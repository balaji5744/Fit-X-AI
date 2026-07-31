import React, { useState } from 'react';
import GlassCard from './ui/GlassCard';
import Button from './ui/Button';
import { Badge } from './ui/Badge';
import { ShoppingBag, CheckSquare, Square, Download, Sparkles, Filter } from 'lucide-react';

export const GroceryListWidget = ({ groceryData = {} }) => {
  const [checkedItems, setCheckedItems] = useState({});

  const categories = Object.keys(groceryData).length > 0 ? groceryData : {
    'Vegetables': ['Spinach - 1kg', 'Broccoli - 500g', 'Tomatoes - 1.5kg', 'Sweet Potatoes - 2kg'],
    'Fruits': ['Bananas - 1.5 dozen', 'Apples - 1kg', 'Mixed Berries - 500g'],
    'Dairy': ['Greek Yogurt - 1.5kg', 'Paneer / Tofu - 2kg', 'Milk - 3L'],
    'Protein Sources': ['Whey Protein - 1kg', 'Lentils - 2kg', 'Chickpeas - 1kg'],
    'Grains': ['Rolled Oats - 1.5kg', 'Basmati Rice - 3kg', 'Quinoa - 1kg'],
    'Nuts & Seeds': ['Raw Almonds - 400g', 'Peanut Butter - 500g', 'Chia Seeds - 250g'],
    'Spices': ['Turmeric Powder', 'Cumin Seeds', 'Black Pepper', 'Sea Salt'],
    'Beverages': ['Green Tea Bags', 'Electrolyte Powder - 1 box']
  };

  const toggleCheck = (itemKey) => {
    setCheckedItems((prev) => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <GlassCard style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            <Sparkles size={14} /> GROQ AI CATEGORIZED GROCERY LIST
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#fff' }}>Automated Program Grocery Planning</h3>
        </div>

        <Button size="sm" variant="secondary" icon={Download} onClick={handlePrint}>
          Export Grocery List
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
        {Object.entries(categories).map(([categoryName, items]) => (
          <div key={categoryName} style={{ background: 'var(--bg-card-alt)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '14px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px' }}>
              📦 {categoryName} ({items.length})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {items.map((item, idx) => {
                const itemKey = `${categoryName}_${idx}`;
                const isChecked = !!checkedItems[itemKey];

                return (
                  <div
                    key={itemKey}
                    onClick={() => toggleCheck(itemKey)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '12.5px',
                      color: isChecked ? 'var(--text-muted)' : '#fff',
                      textDecoration: isChecked ? 'line-through' : 'none',
                      cursor: 'pointer',
                      padding: '4px 0'
                    }}
                  >
                    {isChecked ? <CheckSquare size={16} color="var(--success)" /> : <Square size={16} color="var(--text-muted)" />}
                    <span>{item}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

export default GroceryListWidget;
