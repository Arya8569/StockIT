import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Boxes, 
  Megaphone, 
  WifiOff, 
  Store,
  CheckCircle2,
  Edit2,
  Receipt,
  ShoppingCart,
  Database,
  RotateCcw,
  Menu,
  X
} from 'lucide-react';
import { StoreProfile } from '../types';

interface SidebarProps {
  activeTab: 'dashboard' | 'inventory' | 'promo' | 'pos';
  setActiveTab: (tab: 'dashboard' | 'inventory' | 'promo' | 'pos') => void;
  onSeedDemo: () => void;
  storeProfile: StoreProfile;
  setStoreProfile: React.Dispatch<React.SetStateAction<StoreProfile>>;
  isLiveSupabase: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onSeedDemo,
  storeProfile,
  setStoreProfile,
  isLiveSupabase
}) => {
  const [isEditingShop, setIsEditingShop] = useState(false);
  const [shopNameInput, setShopNameInput] = useState(storeProfile.name);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSaveShopName = () => {
    if (shopNameInput.trim()) {
      setStoreProfile(prev => ({ ...prev, name: shopNameInput.trim() }));
    }
    setIsEditingShop(false);
  };

  const handleSelectTab = (tab: 'dashboard' | 'inventory' | 'promo' | 'pos') => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* 1. Mobile Top Navbar (< md screens) */}
      <div className="md:hidden sticky top-0 z-40 bg-[#213D48] text-white px-4 py-3 flex items-center justify-between shadow-md border-b border-white/10 w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#162B33] to-[#507382] border border-[#DCEEF3]/30 flex items-center justify-center shadow-md">
            <span className="font-black text-base text-[#DCEEF3] tracking-tighter">S</span>
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
              StockIt
              <span className="text-[9px] uppercase font-semibold bg-[#DCEEF3]/20 text-[#DCEEF3] px-1.5 py-0.2 rounded-full tracking-wider">AI</span>
            </h1>
            <p className="text-[10px] text-[#DCEEF3]/80 font-medium truncate max-w-[140px]">{storeProfile.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick tab switch to POS or Dashboard */}
          <button
            onClick={() => handleSelectTab(activeTab === 'pos' ? 'dashboard' : 'pos')}
            className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#DCEEF3] text-[#1A333E] flex items-center gap-1 shadow-sm"
          >
            <ShoppingCart className="w-3 h-3" />
            <span>{activeTab === 'pos' ? 'Dashboard' : 'Billing'}</span>
          </button>

          {/* Hamburger toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[57px] z-40 bg-[#162B33]/95 backdrop-blur-md text-white p-4 border-b border-white/20 shadow-2xl animate-fade-in space-y-3">
          {/* Mobile Navigation Tabs */}
          <nav className="space-y-1.5" aria-label="Mobile Navigation">
            <button
              onClick={() => handleSelectTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                activeTab === 'dashboard' ? 'bg-[#DCEEF3] text-[#1A333E] font-bold' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard Overview</span>
            </button>

            <button
              onClick={() => handleSelectTab('pos')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                activeTab === 'pos' ? 'bg-[#DCEEF3] text-[#1A333E] font-bold' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Billing Counter (Cart & POS)</span>
            </button>

            <button
              onClick={() => handleSelectTab('inventory')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                activeTab === 'inventory' ? 'bg-[#DCEEF3] text-[#1A333E] font-bold' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>Inventory & Triage Table</span>
            </button>

            <button
              onClick={() => handleSelectTab('promo')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                activeTab === 'promo' ? 'bg-[#DCEEF3] text-[#1A333E] font-bold' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Megaphone className="w-4 h-4" />
              <span>Promo Studio (WhatsApp & Posters)</span>
            </button>
          </nav>

          {/* Reset Demo and Close */}
          <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2">
            <button
              onClick={() => { onSeedDemo(); setIsMobileMenuOpen(false); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-bold bg-white/10 hover:bg-white/20 text-white"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D99B78]" />
              <span>Seed Demo Store</span>
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-4 py-2 rounded-xl text-[11px] font-bold bg-[#DCEEF3] text-[#1A333E]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* 2. Desktop Navigation Sidebar (md: screens and up) */}
      <aside 
        className="hidden md:flex w-[240px] flex-shrink-0 bg-[#213D48] text-white flex-col justify-between p-4 h-screen sticky top-0 border-r border-[#162B33]/20 select-none overflow-y-auto"
        aria-label="Merchant Navigation Sidebar"
      >
        <div>
          {/* Brand Mark */}
          <div className="flex items-center gap-2.5 pb-4 border-b border-white/10 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#162B33] to-[#507382] border border-[#DCEEF3]/30 flex items-center justify-center shadow-md">
              <span className="font-black text-lg text-[#DCEEF3] tracking-tighter">S</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5 leading-none">
                StockIt
                <span className="text-[10px] uppercase font-semibold bg-[#DCEEF3]/20 text-[#DCEEF3] px-1.5 py-0.5 rounded-full tracking-wider">AI</span>
              </h1>
              <p className="text-[11px] text-[#DCEEF3]/70 font-medium">Inventory & Promo Hub</p>
            </div>
          </div>

          {/* Store Profile Section */}
          <div className="bg-white/5 rounded-2xl p-3 border border-white/10 mb-5 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#DCEEF3] text-[#1A333E] flex items-center justify-center font-bold text-base shadow-sm ring-2 ring-white/20 flex-shrink-0">
                <Store className="w-5 h-5 text-[#213D48]" />
              </div>
              <div className="overflow-hidden flex-1">
                {isEditingShop ? (
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={shopNameInput}
                      onChange={(e) => setShopNameInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveShopName()}
                      autoFocus
                      className="w-full text-xs bg-[#162B33] text-white px-2 py-1 rounded border border-[#B8D4DE]/50 focus:outline-none"
                      aria-label="Edit Shop Name"
                    />
                    <button 
                      onClick={handleSaveShopName}
                      className="p-1 text-emerald-400 hover:text-emerald-300"
                      title="Save"
                      aria-label="Save Shop Name"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="group flex items-center justify-between cursor-pointer" onClick={() => setIsEditingShop(true)}>
                    <div className="truncate">
                      <h2 className="text-xs font-bold text-white truncate" title={storeProfile.name}>
                        {storeProfile.name}
                      </h2>
                      <p className="text-[10px] text-[#DCEEF3]/75 font-medium">{storeProfile.subtitle}</p>
                    </div>
                    <Edit2 className="w-3 h-3 text-[#DCEEF3]/40 group-hover:text-white transition-colors flex-shrink-0 ml-1" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="space-y-1.5" aria-label="Main Navigation">
            {/* Dashboard */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCEEF3] ${
                activeTab === 'dashboard'
                  ? 'bg-[#DCEEF3] text-[#1A333E] shadow-sm font-bold'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
              aria-current={activeTab === 'dashboard' ? 'page' : undefined}
            >
              <LayoutDashboard className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-[#1A333E]' : 'text-[#DCEEF3]/70'}`} />
              <span>Dashboard</span>
            </button>

            {/* Billing Counter */}
            <button
              onClick={() => setActiveTab('pos')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCEEF3] ${
                activeTab === 'pos'
                  ? 'bg-[#DCEEF3] text-[#1A333E] shadow-sm font-bold'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
              aria-current={activeTab === 'pos' ? 'page' : undefined}
            >
              <ShoppingCart className={`w-4 h-4 ${activeTab === 'pos' ? 'text-[#1A333E]' : 'text-[#DCEEF3]/70'}`} />
              <span>Billing Counter</span>
            </button>

            {/* Inventory & Triage */}
            <button
              onClick={() => setActiveTab('inventory')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCEEF3] ${
                activeTab === 'inventory'
                  ? 'bg-[#DCEEF3] text-[#1A333E] shadow-sm font-bold'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
              aria-current={activeTab === 'inventory' ? 'page' : undefined}
            >
              <Boxes className={`w-4 h-4 ${activeTab === 'inventory' ? 'text-[#1A333E]' : 'text-[#DCEEF3]/70'}`} />
              <span>Inventory & Triage</span>
            </button>

            {/* Promo Studio */}
            <button
              onClick={() => setActiveTab('promo')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCEEF3] ${
                activeTab === 'promo'
                  ? 'bg-[#DCEEF3] text-[#1A333E] shadow-sm font-bold'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
              }`}
              aria-current={activeTab === 'promo' ? 'page' : undefined}
            >
              <Megaphone className={`w-4 h-4 ${activeTab === 'promo' ? 'text-[#1A333E]' : 'text-[#DCEEF3]/70'}`} />
              <span>Promo Studio</span>
            </button>

            {/* Seed Demo Action */}
            <button
              onClick={onSeedDemo}
              className="w-full flex items-center gap-3 px-3.5 py-2 rounded-full text-xs font-semibold text-white/90 hover:bg-white/10 transition-all duration-150 text-left mt-3 bg-white/5 border border-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCEEF3]"
              title="Seed / Reset 15 realistic Indian Kirana SKUs with dynamic expiry"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D99B78]" />
              <span>Seed Demo Inventory</span>
            </button>
          </nav>
        </div>

        {/* Bottom Utility Indicator */}
        <div className="pt-3 border-t border-white/10 space-y-1.5">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/25 text-[#DCEEF3] text-xs font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-semibold tracking-wide">Ready & Connected</span>
          </div>
        </div>
      </aside>

      {/* 3. Mobile Bottom Navigation Bar (< md screens) */}
      <nav 
        aria-label="Mobile Quick Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#213D48]/95 backdrop-blur-md border-t border-white/10 px-2 py-1.5 flex items-center justify-around shadow-2xl select-none"
      >
        <button
          onClick={() => handleSelectTab('dashboard')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
            activeTab === 'dashboard' ? 'text-[#DCEEF3] font-bold scale-105' : 'text-white/60 hover:text-white'
          }`}
          aria-label="Dashboard Tab"
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Dashboard</span>
        </button>

        <button
          onClick={() => handleSelectTab('pos')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
            activeTab === 'pos' ? 'text-[#DCEEF3] font-bold scale-105' : 'text-white/60 hover:text-white'
          }`}
          aria-label="Billing Counter Tab"
        >
          <ShoppingCart className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Billing</span>
        </button>

        <button
          onClick={() => handleSelectTab('inventory')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
            activeTab === 'inventory' ? 'text-[#DCEEF3] font-bold scale-105' : 'text-white/60 hover:text-white'
          }`}
          aria-label="Inventory Tab"
        >
          <Boxes className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Inventory</span>
        </button>

        <button
          onClick={() => handleSelectTab('promo')}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
            activeTab === 'promo' ? 'text-[#DCEEF3] font-bold scale-105' : 'text-white/60 hover:text-white'
          }`}
          aria-label="Promo Studio Tab"
        >
          <Megaphone className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Promo</span>
        </button>
      </nav>
    </>
  );
};
