import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { HeaderBar } from './components/HeaderBar';
import { OverviewCards } from './components/OverviewCards';
import { AnalyticsRow } from './components/AnalyticsRow';
import { TriageTable } from './components/TriageTable';
import { PromoStudio } from './components/PromoStudio';
import { PromoStudioModal } from './components/PromoStudioModal';
import { CounterPOS } from './components/CounterPOS';
import { OnboardingModal } from './components/OnboardingModal';
import { INITIAL_STORE_PROFILE } from './data/sampleData';
import { InventoryItem, StoreProfile } from './types';
import { parseAndValidateCSV } from './utils/triageEngine';
import { 
  fetchProducts, 
  loadSamplePreset,
  batchUpsertProducts, 
  checkoutCart, 
  subscribeToRealtimeInventory 
} from './services/inventoryService';
import { isSupabaseConfigured } from './lib/supabaseClient';

const LOCAL_STORAGE_ONBOARDING_KEY = 'stockit_onboarding_completed_v1';
const LOCAL_STORAGE_PROFILE_KEY = 'stockit_store_profile_v1';

export function App() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [storeProfile, setStoreProfile] = useState<StoreProfile>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to load profile:', e);
    }
    return INITIAL_STORE_PROFILE;
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'promo' | 'pos'>('dashboard');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'near-expiry' | 'overstock' | 'stockout' | 'healthy' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePromoItem, setActivePromoItem] = useState<InventoryItem | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<'kirana' | 'pharmacy'>('kirana');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Check if first-time user
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    return !localStorage.getItem(LOCAL_STORAGE_ONBOARDING_KEY);
  });

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  // Initial load
  const loadInventory = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await fetchProducts();
      setItems(data as unknown as InventoryItem[]);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventory();

    const unsubscribe = subscribeToRealtimeInventory(
      () => {
        fetchProducts().then(res => setItems(res as unknown as InventoryItem[]));
        showNotification('Live inventory update synced from Supabase!');
      },
      () => {
        showNotification('New transaction recorded in Supabase Invoices!');
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [loadInventory]);

  // Save profile changes
  const handleUpdateStoreProfile = (newProfileOrUpdater: any) => {
    setStoreProfile((prev) => {
      const updated = typeof newProfileOrUpdater === 'function' ? newProfileOrUpdater(prev) : newProfileOrUpdater;
      try {
        localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn('Failed to save profile:', err);
      }
      return updated;
    });
  };

  // Onboarding completion handler
  const handleOnboardingComplete = async ({ profile, inventoryMode, samplePreset, customItems }) => {
    handleUpdateStoreProfile(profile);
    localStorage.setItem(LOCAL_STORAGE_ONBOARDING_KEY, 'true');
    setShowOnboarding(false);

    if (inventoryMode === 'custom_csv' && customItems?.length > 0) {
      const updated = await batchUpsertProducts(customItems);
      setItems(updated as unknown as InventoryItem[]);
      showNotification(`Welcome, ${profile.name}! Loaded ${customItems.length} custom SKUs.`);
    } else {
      const presetKey = samplePreset || 'kirana';
      setActivePreset(presetKey);
      const seeded = await loadSamplePreset(presetKey);
      setItems(seeded as unknown as InventoryItem[]);
      showNotification(`Welcome, ${profile.name}! Loaded ${presetKey === 'pharmacy' ? 'Pharmacy' : 'Kirana & Bakery'} sample inventory.`);
    }
  };

  // Handle Preset Switching ("Kirana & Bakery" vs "Neighborhood Pharmacy")
  const handleSelectPreset = async (presetKey: 'kirana' | 'pharmacy') => {
    try {
      setActivePreset(presetKey);
      const seeded = await loadSamplePreset(presetKey);
      setItems(seeded as unknown as InventoryItem[]);
      setSelectedFilter(null);
      setSearchQuery('');
      showNotification(`Loaded ${presetKey === 'pharmacy' ? 'Neighborhood Pharmacy' : 'Kirana & Bakery'} preset (15 SKUs)!`);
    } catch (err) {
      showNotification('Failed to switch preset.');
    }
  };

  // CSV file upload handler with validation
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (content) {
        const { items: validatedItems, errors } = parseAndValidateCSV(content);

        if (validatedItems.length > 0) {
          const updated = await batchUpsertProducts(validatedItems);
          setItems(updated as unknown as InventoryItem[]);
          
          if (errors.length > 0) {
            showNotification(`Imported ${validatedItems.length} SKUs (${errors.length} malformed rows skipped).`);
          } else {
            showNotification(`Successfully imported and synced all ${validatedItems.length} SKUs from ${file.name}!`);
          }
        } else {
          showNotification(errors[0] || 'Could not parse any valid rows from CSV.');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Counter POS Checkout Callback
  const handlePOSCheckout = async (checkoutPayload: any) => {
    const result = await checkoutCart(checkoutPayload);
    if (result.success && result.updatedProducts) {
      setItems(result.updatedProducts as unknown as InventoryItem[]);
      showNotification(`Invoice ${result.invoice.invoice_number} saved & stock deducted!`);
    }
    return result;
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#DCEEF3] text-[#162B33]">
      {/* First-Time User Onboarding Screen */}
      {showOnboarding && (
        <OnboardingModal
          initialProfile={storeProfile}
          onComplete={handleOnboardingComplete}
        />
      )}

      {/* 1. Left Navigation Sidebar (Responsive Mobile Header + Desktop Sidebar) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSeedDemo={() => handleSelectPreset(activePreset)}
        storeProfile={storeProfile}
        setStoreProfile={handleUpdateStoreProfile}
        isLiveSupabase={isSupabaseConfigured}
      />

      {/* 2. Main Content Canvas */}
      <main className="flex-1 p-3 sm:p-5 md:p-6 lg:p-8 max-w-7xl mx-auto overflow-y-auto w-full pb-24 md:pb-8">
        {/* Toast Notification */}
        {notification && (
          <div className="fixed bottom-20 sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 bg-[#213D48] text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl border border-white/20 animate-bounce sm:max-w-md">
            {notification}
          </div>
        )}

        {/* Top Header Bar */}
        <HeaderBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onFileUpload={handleFileUpload}
          onOpenPromoStudio={() => setActiveTab('promo')}
          activePreset={activePreset}
          activeTab={activeTab}
        />

        {/* Tab 1: Dashboard View */}
        {activeTab === 'dashboard' && (
          <>
            {/* Overview Section (4 rounded summary KPI cards) */}
            <OverviewCards
              items={items}
              selectedFilter={selectedFilter}
              setSelectedFilter={setSelectedFilter}
            />

            {/* Middle Analytics Row (2-column grid: SVG Donut + Top Priority Items) */}
            <AnalyticsRow
              items={items}
              onSelectItemForPromo={(item) => setActivePromoItem(item)}
            />

            {/* Bottom Section: Interactive Triage & Action Table */}
            <TriageTable
              items={items}
              selectedFilter={selectedFilter}
              setSelectedFilter={setSelectedFilter}
              onSelectItemForPromo={(item) => setActivePromoItem(item)}
              searchQuery={searchQuery}
            />
          </>
        )}

        {/* Tab 2: Counter Billing (POS) Checkout View */}
        {activeTab === 'pos' && (
          <CounterPOS
            products={items}
            onCheckout={handlePOSCheckout}
            onSeedDemo={() => handleSelectPreset(activePreset)}
            storeProfile={storeProfile}
            isLiveSupabase={isSupabaseConfigured}
          />
        )}

        {/* Tab 3: Inventory & Triage Direct View */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <OverviewCards
              items={items}
              selectedFilter={selectedFilter}
              setSelectedFilter={setSelectedFilter}
            />
            <TriageTable
              items={items}
              selectedFilter={selectedFilter}
              setSelectedFilter={setSelectedFilter}
              onSelectItemForPromo={(item) => setActivePromoItem(item)}
              searchQuery={searchQuery}
            />
          </div>
        )}

        {/* Tab 4: Promo Studio View */}
        {activeTab === 'promo' && (
          <PromoStudio
            items={items}
            storeProfile={storeProfile}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSelectPromoItem={(item) => setActivePromoItem(item)}
          />
        )}
      </main>

      {/* Interactive Promo Studio Modal */}
      {activePromoItem && (
        <PromoStudioModal
          item={activePromoItem}
          storeProfile={storeProfile}
          onClose={() => setActivePromoItem(null)}
        />
      )}
    </div>
  );
}

export default App;
