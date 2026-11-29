import React from 'react';
import { InventoryItem } from '../types';
import { formatINR } from '../utils/inventoryEngine';
import { Sparkles, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

interface AnalyticsRowProps {
  items: InventoryItem[];
  onSelectItemForPromo: (item: InventoryItem) => void;
}

export const AnalyticsRow: React.FC<AnalyticsRowProps> = ({
  items,
  onSelectItemForPromo
}) => {
  // Stock Health Breakdown Calculations
  const total = items.length || 1;
  const healthyCount = items.filter(it => it.status === 'healthy').length;
  const nearExpiryCount = items.filter(it => it.status === 'near-expiry').length;
  const overstockCount = items.filter(it => it.status === 'overstock').length;
  const stockoutCount = items.filter(it => it.status === 'stockout').length;

  const healthyPct = Math.round((healthyCount / total) * 100);
  const nearExpiryPct = Math.round((nearExpiryCount / total) * 100);
  const overstockPct = Math.round((overstockCount / total) * 100);
  const stockoutPct = Math.max(0, 100 - (healthyPct + nearExpiryPct + overstockPct));

  // Top 6 priority items to clear sorted by Rupee value at risk
  const priorityItems = [...items]
    .filter(it => it.status === 'near-expiry' || it.status === 'overstock')
    .sort((a, b) => b.riskValue - a.riskValue)
    .slice(0, 6);

  const maxRiskValue = Math.max(...priorityItems.map(p => p.riskValue), 1000);

  // SVG Donut Chart Geometry
  const radius = 56;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  // Offsets for 4 segments
  const healthyStroke = (healthyPct / 100) * circumference;
  const nearExpiryStroke = (nearExpiryPct / 100) * circumference;
  const overstockStroke = (overstockPct / 100) * circumference;
  const stockoutStroke = (stockoutPct / 100) * circumference;

  return (
    <section aria-label="Stock Health & Priority Analytics" className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
      {/* Left Card: Stock Health Breakdown */}
      <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#B8D4DE] shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#162B33]">Stock Health Breakdown</h3>
              <p className="text-xs text-[#507382]">Proportion of Healthy vs. At-Risk inventory</p>
            </div>
            <div className="p-1.5 rounded-lg bg-[#E2F1EE] text-[#213D48]">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 my-2">
            {/* SVG Donut */}
            <div className="relative flex items-center justify-center">
              <svg 
                width="150" 
                height="150" 
                viewBox="0 0 160 160" 
                className="transform -rotate-90"
                role="img"
                aria-label="Stock Health Breakdown Donut Chart"
              >
                {/* Background track */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#E4EFF3"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />
                {/* Segment 1: Healthy (Slate Teal) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#213D48"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={`${healthyStroke} ${circumference}`}
                  strokeDashoffset={0}
                  className="transition-all duration-500"
                />
                {/* Segment 2: Near Expiry (Amber) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#D99B78"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={`${nearExpiryStroke} ${circumference}`}
                  strokeDashoffset={-healthyStroke}
                  className="transition-all duration-500"
                />
                {/* Segment 3: Overstock (Slate Blue) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#507382"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={`${overstockStroke} ${circumference}`}
                  strokeDashoffset={-(healthyStroke + nearExpiryStroke)}
                  className="transition-all duration-500"
                />
                {/* Segment 4: Stockout (Coral Alert) */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="#D9826C"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={`${stockoutStroke} ${circumference}`}
                  strokeDashoffset={-(healthyStroke + nearExpiryStroke + overstockStroke)}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-black text-[#162B33]">{healthyPct}%</span>
                <span className="block text-[10px] font-semibold text-[#507382] uppercase tracking-wider">Healthy</span>
              </div>
            </div>

            {/* Crisp Legend */}
            <div className="space-y-2 text-xs flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#213D48]"></span>
                  <span className="text-[#162B33] font-medium">Healthy Stock</span>
                </div>
                <span className="font-bold text-[#162B33]">{healthyCount} ({healthyPct}%)</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#D99B78]"></span>
                  <span className="text-[#162B33] font-medium">Near-Expiry</span>
                </div>
                <span className="font-bold text-[#B36841]">{nearExpiryCount} ({nearExpiryPct}%)</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#507382]"></span>
                  <span className="text-[#162B33] font-medium">Overstock / Dead</span>
                </div>
                <span className="font-bold text-[#213D48]">{overstockCount} ({overstockPct}%)</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#D9826C]"></span>
                  <span className="text-[#162B33] font-medium">Stockout Risk</span>
                </div>
                <span className="font-bold text-[#BA4931]">{stockoutCount} ({stockoutPct}%)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#B8D4DE]/40 flex items-center justify-between text-xs text-[#507382]">
          <span>Optimal Kirana Threshold: &gt;75% healthy</span>
          <span className={`font-bold ${healthyPct >= 70 ? 'text-emerald-700' : 'text-amber-700'}`}>
            {healthyPct >= 70 ? '✓ Balanced' : '⚠️ Action Needed'}
          </span>
        </div>
      </div>

      {/* Right Card: Top Priority Items to Clear */}
      <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#B8D4DE] shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-[#162B33]">Top Priority Items to Clear</h3>
              <p className="text-xs text-[#507382]">Ranked by Rupee value at risk (Expiry or Locked Capital)</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D99B78] bg-[#FBF0EA] px-2.5 py-1 rounded-full border border-[#D99B78]/40">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Highest Exposure</span>
            </div>
          </div>

          <div className="space-y-3 mt-3">
            {priorityItems.length === 0 ? (
              <p className="text-xs text-[#507382] py-8 text-center italic">
                No critical expiry or overstock items detected! Your inventory is in great health.
              </p>
            ) : (
              priorityItems.map((item) => {
                const fillPercentage = Math.min(100, Math.max(12, (item.riskValue / maxRiskValue) * 100));
                return (
                  <div 
                    key={item.id} 
                    className="group cursor-pointer hover:bg-[#F3F8FA] p-2 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#213D48]"
                    onClick={() => onSelectItemForPromo(item)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectItemForPromo(item)}
                    role="button"
                    tabIndex={0}
                    title={`Click to generate Hyperlocal Promo for ${item.name}`}
                    aria-label={`Generate promo for ${item.name}`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="flex items-center gap-2 truncate max-w-[65%]">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${item.status === 'near-expiry' ? 'bg-[#D99B78]' : 'bg-[#507382]'}`} />
                        <span className="font-bold text-[#162B33] truncate">{item.name}</span>
                        <span className="text-[10px] text-[#507382] bg-[#E4EFF3] px-1.5 py-0.2 rounded font-medium">
                          {item.status === 'near-expiry' ? `${item.daysToExpiry}d left` : 'Dead stock'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="font-black text-[#162B33]">{formatINR(item.riskValue)}</span>
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] font-bold text-[#213D48] flex items-center gap-0.5">
                          Promo <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar: Slate-Teal (#507382) on #E4EFF3 track */}
                    <div className="w-full h-2.5 bg-[#E4EFF3] rounded-full overflow-hidden relative">
                      <div
                        className="h-full rounded-full transition-all duration-500 bg-[#507382] group-hover:bg-[#213D48]"
                        style={{ width: `${fillPercentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#B8D4DE]/40 flex items-center justify-between text-xs text-[#507382]">
          <span>💡 Tip: Click any row above to instantly draft AI WhatsApp blasts</span>
          <button 
            onClick={() => priorityItems[0] && onSelectItemForPromo(priorityItems[0])}
            className="flex items-center gap-1 font-bold text-[#213D48] hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D99B78]" />
            <span>Clear Top Exposure</span>
          </button>
        </div>
      </div>
    </section>
  );
};
