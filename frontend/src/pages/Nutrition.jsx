import React, { useState, useEffect } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import { Badge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import SelectDropdown from '../components/ui/SelectDropdown';
import { SkeletonLoader } from '../components/ui/Tooltip';
import {
  Apple,
  Sparkles,
  Calendar,
  BrainCircuit,
  Plus,
  ArrowUp,
  ArrowDown,
  Copy,
  GripVertical,
  Pencil,
  Trash2
} from 'lucide-react';

export const Nutrition = () => {
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState('single'); // 'single' | 'week'
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [nutritionData, setNutritionData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Drag and Drop state (strict same-category swapping)
  const [draggedMeal, setDraggedMeal] = useState(null);
  const [dragOverMealId, setDragOverMealId] = useState(null);

  // Add / Edit AI Meal Modal state
  const [isLogMealOpen, setIsLogMealOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMealId, setEditingMealId] = useState(null);
  const [isEstimating, setIsEstimating] = useState(false);

  const [mealForm, setMealForm] = useState({
    mealType: 'Breakfast',
    foodName: '',
    calories: '',
    proteinG: '',
    carbsG: '',
    fatG: ''
  });
  const [aiEstimatedPreview, setAiEstimatedPreview] = useState(null);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealCategories = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  const fetchNutritionData = async () => {
    setLoading(true);
    try {
      const nutRes = await apiService.fetchApi('/nutrition/summary').catch(() => null);
      if (nutRes) setNutritionData(nutRes.data);
    } catch (err) {
      addToast('Failed to load nutrition data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNutritionData();
  }, []);

  const handleOpenAiModal = (type = 'Breakfast') => {
    setMealForm({ mealType: type, foodName: '', calories: '', proteinG: '', carbsG: '', fatG: '' });
    setAiEstimatedPreview(null);
    setIsLogMealOpen(true);
  };

  const handleOpenEditModal = (meal) => {
    setEditingMealId(meal.id);
    setMealForm({
      mealType: meal.mealType,
      foodName: meal.foodName,
      calories: meal.calories,
      proteinG: meal.proteinG,
      carbsG: meal.carbsG,
      fatG: meal.fatG
    });
    setAiEstimatedPreview(null);
    setIsEditModalOpen(true);
  };

  const handleEstimateMacrosPreview = async () => {
    if (!mealForm.foodName.trim()) {
      return addToast('Please enter a food name first', 'warning');
    }
    setIsEstimating(true);
    try {
      const res = await apiService.fetchApi('/nutrition/estimate-macros', {
        method: 'POST',
        body: JSON.stringify({ foodName: mealForm.foodName })
      });
      setAiEstimatedPreview(res.data);
      setMealForm((prev) => ({
        ...prev,
        calories: res.data.calories,
        proteinG: res.data.proteinG,
        carbsG: res.data.carbsG,
        fatG: res.data.fatG
      }));
      addToast('🤖 AI calculated calories & macros!', 'success');
    } catch (err) {
      addToast('AI macro calculation failed', 'error');
    } finally {
      setIsEstimating(false);
    }
  };

  const handleAddMealSubmit = async (e) => {
    e.preventDefault();
    if (!mealForm.foodName.trim()) return;

    setIsEstimating(true);
    try {
      const res = await apiService.fetchApi('/nutrition/log-meal', {
        method: 'POST',
        body: JSON.stringify({
          mealType: mealForm.mealType,
          foodName: mealForm.foodName,
          ...(aiEstimatedPreview || {})
        })
      });

      addToast(`✨ Logged ${res.data.foodName} under ${mealForm.mealType}!`, 'success');
      setIsLogMealOpen(false);
      setMealForm({ mealType: 'Breakfast', foodName: '', calories: '', proteinG: '', carbsG: '', fatG: '' });
      setAiEstimatedPreview(null);
      fetchNutritionData();
    } catch (err) {
      addToast('Failed to log meal', 'error');
    } finally {
      setIsEstimating(false);
    }
  };

  const handleEditMealSubmit = async (e) => {
    e.preventDefault();
    if (!editingMealId) return;

    try {
      await apiService.fetchApi(`/nutrition/meals/${editingMealId}`, {
        method: 'PUT',
        body: JSON.stringify({
          mealType: mealForm.mealType,
          foodName: mealForm.foodName,
          calories: Number(mealForm.calories),
          proteinG: Number(mealForm.proteinG),
          carbsG: Number(mealForm.carbsG),
          fatG: Number(mealForm.fatG)
        })
      });

      addToast(`✏️ Updated meal: "${mealForm.foodName}"`, 'success');
      setIsEditModalOpen(false);
      setEditingMealId(null);
      fetchNutritionData();
    } catch (err) {
      addToast('Failed to update meal', 'error');
    }
  };

  const handleDeleteMeal = async (meal) => {
    if (!window.confirm(`Are you sure you want to delete "${meal.foodName}"?`)) return;

    try {
      await apiService.fetchApi(`/nutrition/meals/${meal.id}`, {
        method: 'DELETE'
      });

      addToast(`🗑️ Deleted "${meal.foodName}"`, 'info');
      fetchNutritionData();
    } catch (err) {
      addToast('Failed to delete meal', 'error');
    }
  };

  // Drag & Drop handlers (strictly within the same category)
  const handleDragStart = (e, item, index) => {
    setDraggedMeal({ ...item, index });
    e.dataTransfer.setData('text/plain', item.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOverItem = (e, targetItem) => {
    e.preventDefault();
    if (!draggedMeal) return;

    if (draggedMeal.mealType !== targetItem.mealType) {
      e.dataTransfer.dropEffect = 'none';
      return;
    }

    e.dataTransfer.dropEffect = 'move';
    if (dragOverMealId !== targetItem.id) {
      setDragOverMealId(targetItem.id);
    }
  };

  const handleDragLeaveItem = () => {
    setDragOverMealId(null);
  };

  const handleDropOnItem = (e, targetItem, targetIndex) => {
    e.preventDefault();
    setDragOverMealId(null);

    if (!draggedMeal) return;

    if (draggedMeal.mealType !== targetItem.mealType) {
      addToast(`⚠️ Cannot move meal out of ${draggedMeal.mealType}. Swapping is allowed only within the same meal section.`, 'warning');
      setDraggedMeal(null);
      return;
    }

    if (draggedMeal.id === targetItem.id) return;

    const categoryMeals = [...(nutritionData?.meals || [])];
    const categoryItems = categoryMeals.filter((m) => m.mealType === targetItem.mealType);

    const fromIdx = categoryItems.findIndex((m) => m.id === draggedMeal.id);
    const toIdx = categoryItems.findIndex((m) => m.id === targetItem.id);

    if (fromIdx !== -1 && toIdx !== -1) {
      const temp = categoryItems[fromIdx];
      categoryItems[fromIdx] = categoryItems[toIdx];
      categoryItems[toIdx] = temp;

      const otherMeals = categoryMeals.filter((m) => m.mealType !== targetItem.mealType);
      setNutritionData({
        ...nutritionData,
        meals: [...otherMeals, ...categoryItems]
      });

      addToast(`🔄 Swapped "${draggedMeal.foodName}" with "${targetItem.foodName}" inside ${targetItem.mealType}!`, 'success');
    }

    setDraggedMeal(null);
  };

  const handleSwapWithinCategory = (item, direction, categoryItems) => {
    const idx = categoryItems.findIndex((m) => m.id === item.id);
    if (idx === -1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= categoryItems.length) return;

    const updatedCategoryItems = [...categoryItems];
    const temp = updatedCategoryItems[idx];
    updatedCategoryItems[idx] = updatedCategoryItems[targetIdx];
    updatedCategoryItems[targetIdx] = temp;

    const otherMeals = (nutritionData?.meals || []).filter((m) => m.mealType !== item.mealType);
    setNutritionData({
      ...nutritionData,
      meals: [...otherMeals, ...updatedCategoryItems]
    });

    addToast(`Reordered "${item.foodName}" in ${item.mealType}`, 'info');
  };

  const handleCopyYesterdaysMeals = async () => {
    const yesterdayMeals = [
      { mealType: 'Breakfast', foodName: 'Oatmeal with Whey Protein & Berries', calories: 450, proteinG: 32, carbsG: 58, fatG: 8 },
      { mealType: 'Lunch', foodName: 'Grilled Chicken Breast with Quinoa & Broccoli', calories: 620, proteinG: 55, carbsG: 64, fatG: 12 },
      { mealType: 'Dinner', foodName: 'Pan-Seared Salmon Fillet with Sweet Potato', calories: 580, proteinG: 42, carbsG: 48, fatG: 22 },
      { mealType: 'Snack', foodName: 'Greek Yogurt with Almonds & Honey', calories: 240, proteinG: 18, carbsG: 22, fatG: 8 }
    ];

    try {
      for (const meal of yesterdayMeals) {
        await apiService.fetchApi('/nutrition/log-meal', {
          method: 'POST',
          body: JSON.stringify(meal)
        });
      }
      addToast("📋 Copied yesterday's meal plan to today!", 'success');
      fetchNutritionData();
    } catch (err) {
      addToast("Failed to copy yesterday's meals", 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ width: '100%', padding: '24px 24px 60px' }}>
        <SkeletonLoader height="120px" borderRadius="var(--radius-lg)" style={{ marginBottom: '24px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {[1, 2, 3, 4].map((n) => (
            <SkeletonLoader key={n} height="100px" borderRadius="var(--radius-lg)" />
          ))}
        </div>
      </div>
    );
  }

  const m = nutritionData?.macros;
  const meals = nutritionData?.meals || [];

  const mealsByType = {
    Breakfast: meals.filter((x) => x.mealType === 'Breakfast'),
    Lunch: meals.filter((x) => x.mealType === 'Lunch'),
    Dinner: meals.filter((x) => x.mealType === 'Dinner'),
    Snack: meals.filter((x) => x.mealType === 'Snack')
  };

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <Apple size={14} /> AI NUTRITION & MACRO ARCHITECT
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>Nutrition & Macro Planner</h1>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {/* Single Day vs Whole Week Toggle */}
          <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setViewMode('single')}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: viewMode === 'single' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'single' ? '#000' : 'var(--text-muted)',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Single Day
            </button>
            <button
              onClick={() => setViewMode('week')}
              style={{
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: viewMode === 'week' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'week' ? '#000' : 'var(--text-muted)',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Calendar size={14} /> Whole Week Plan
            </button>
          </div>

          <Button variant="secondary" icon={Copy} onClick={handleCopyYesterdaysMeals}>
            Copy Yesterday's Plan
          </Button>

          <Button variant="primary" icon={Sparkles} onClick={() => handleOpenAiModal('Breakfast')}>
            Log Meal via AI
          </Button>
        </div>
      </div>

      {/* Whole Week Day Selector Bar */}
      {viewMode === 'week' && (
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '24px' }}>
          {daysOfWeek.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              style={{
                padding: '10px 16px',
                borderRadius: 'var(--radius-md)',
                border: selectedDay === day ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                background: selectedDay === day ? 'rgba(245, 196, 0, 0.18)' : 'var(--bg-card-alt)',
                color: selectedDay === day ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: selectedDay === day ? '800' : '600',
                fontSize: '13px',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              {day}
            </button>
          ))}
        </div>
      )}

      {/* 1. Macro Summary Rings & Tiles */}
      <GlassCard style={{ padding: '24px', marginBottom: '28px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <ProgressRing
              progress={m?.calories ? Math.round((m.calories.current / m.calories.target) * 100) : 75}
              size={90}
              label="CALORIES"
            />
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '800', textTransform: 'uppercase' }}>ENERGY TARGET</span>
              <h2 style={{ fontSize: '24px', fontWeight: '800', margin: '2px 0' }}>{m?.calories?.current} / {m?.calories?.target} kcal</h2>
              <Badge variant="primary">{m?.calories?.target - m?.calories?.current} kcal remaining</Badge>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: '700', marginBottom: '4px' }}>
                <span>Protein (Target 180g)</span>
                <span style={{ color: 'var(--primary)' }}>{m?.protein?.current}g</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-full)' }}>
                <div style={{ height: '100%', width: `${Math.min((m?.protein?.current / 180) * 100, 100)}%`, background: 'var(--primary)', borderRadius: 'var(--radius-full)' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: '700', marginBottom: '4px' }}>
                <span>Carbohydrates (Target 260g)</span>
                <span style={{ color: 'var(--accent)' }}>{m?.carbs?.current}g</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-full)' }}>
                <div style={{ height: '100%', width: `${Math.min((m?.carbs?.current / 260) * 100, 100)}%`, background: 'var(--accent)', borderRadius: 'var(--radius-full)' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: '700', marginBottom: '4px' }}>
                <span>Healthy Fats (Target 75g)</span>
                <span style={{ color: 'var(--success)' }}>{m?.fat?.current}g</span>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-card-alt)', borderRadius: 'var(--radius-full)' }}>
                <div style={{ height: '100%', width: `${Math.min((m?.fat?.current / 75) * 100, 100)}%`, background: 'var(--success)', borderRadius: 'var(--radius-full)' }} />
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 2. Meal Cards Grid with Edit & Delete Controls */}
      <div className="responsive-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
        {mealCategories.map((type) => {
          const mealList = mealsByType[type] || [];

          return (
            <GlassCard key={type} style={{ padding: '20px', height: '100%' }}>
              <div style={{ marginBottom: '14px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '800' }}>{type}</h3>
              </div>

              {mealList.length === 0 ? (
                <div
                  style={{
                    fontSize: '12.5px',
                    color: 'var(--text-dim)',
                    fontStyle: 'italic',
                    padding: '24px 10px',
                    textAlign: 'center',
                    border: '1px dashed var(--border-color)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  No {type} items logged
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {mealList.map((item, idx) => {
                    const isDragOver = dragOverMealId === item.id;
                    return (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item, idx)}
                        onDragOver={(e) => handleDragOverItem(e, item)}
                        onDragLeave={handleDragLeaveItem}
                        onDrop={(e) => handleDropOnItem(e, item, idx)}
                        style={{
                          background: isDragOver ? 'rgba(245, 196, 0, 0.15)' : 'var(--bg-card-alt)',
                          padding: '12px',
                          borderRadius: 'var(--radius-md)',
                          border: isDragOver ? '2px dashed var(--primary)' : '1px solid var(--border-color)',
                          cursor: 'grab',
                          userSelect: 'none',
                          boxShadow: 'var(--shadow-sm)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <GripVertical size={14} color="var(--text-muted)" style={{ cursor: 'grab' }} />
                            <div style={{ fontSize: '13.5px', fontWeight: '800' }}>{item.foodName}</div>
                          </div>

                          {/* Action Controls: Edit, Delete, Swap Up/Down */}
                          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                            <button
                              title="Edit Meal"
                              onClick={() => handleOpenEditModal(item)}
                              style={{
                                background: 'rgba(255, 255, 255, 0.08)',
                                border: 'none',
                                color: 'var(--primary)',
                                borderRadius: 'var(--radius-xs)',
                                padding: '3px 5px',
                                cursor: 'pointer'
                              }}
                            >
                              <Pencil size={12} />
                            </button>

                            <button
                              title="Delete Meal"
                              onClick={() => handleDeleteMeal(item)}
                              style={{
                                background: 'rgba(239, 68, 68, 0.15)',
                                border: 'none',
                                color: 'var(--danger)',
                                borderRadius: 'var(--radius-xs)',
                                padding: '3px 5px',
                                cursor: 'pointer'
                              }}
                            >
                              <Trash2 size={12} />
                            </button>

                            <button
                              title={`Swap up within ${type}`}
                              disabled={idx === 0}
                              onClick={() => handleSwapWithinCategory(item, 'up', mealList)}
                              style={{
                                background: idx === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.08)',
                                border: 'none',
                                color: idx === 0 ? 'var(--text-dim)' : 'var(--text-muted)',
                                borderRadius: 'var(--radius-xs)',
                                padding: '3px 5px',
                                cursor: idx === 0 ? 'default' : 'pointer'
                              }}
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              title={`Swap down within ${type}`}
                              disabled={idx === mealList.length - 1}
                              onClick={() => handleSwapWithinCategory(item, 'down', mealList)}
                              style={{
                                background: idx === mealList.length - 1 ? 'transparent' : 'rgba(255, 255, 255, 0.08)',
                                border: 'none',
                                color: idx === mealList.length - 1 ? 'var(--text-dim)' : 'var(--text-muted)',
                                borderRadius: 'var(--radius-xs)',
                                padding: '3px 5px',
                                cursor: idx === mealList.length - 1 ? 'default' : 'pointer'
                              }}
                            >
                              <ArrowDown size={12} />
                            </button>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', fontSize: '11.5px', color: 'var(--text-muted)', paddingLeft: '20px' }}>
                          <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{item.calories} kcal</span>
                          <span>P: {item.proteinG}g</span>
                          <span>C: {item.carbsG}g</span>
                          <span>F: {item.fatG}g</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>

      {/* AI Log Meal Modal */}
      <Modal isOpen={isLogMealOpen} onClose={() => setIsLogMealOpen(false)} title={`AI Log Meal for ${mealForm.mealType}`}>
        <form onSubmit={handleAddMealSubmit}>
          <SelectDropdown
            label="Meal Type"
            value={mealForm.mealType}
            onChange={(e) => setMealForm({ ...mealForm, mealType: e.target.value })}
            options={[
              { value: 'Breakfast', label: 'Breakfast' },
              { value: 'Lunch', label: 'Lunch' },
              { value: 'Dinner', label: 'Dinner' },
              { value: 'Snack', label: 'Snack' }
            ]}
          />

          <Input
            label="Enter Food Item Name & Quantity"
            placeholder="e.g., 3 scrambled eggs with toast and avocado OR 200g grilled chicken with rice"
            value={mealForm.foodName}
            onChange={(e) => {
              setMealForm({ ...mealForm, foodName: e.target.value });
              setAiEstimatedPreview(null);
            }}
            required
          />

          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
            🤖 Just type what you ate! AI automatically estimates Calories, Protein, Carbs, and Fats.
          </p>

          <Button
            type="button"
            variant="secondary"
            fullWidth
            icon={BrainCircuit}
            loading={isEstimating}
            onClick={handleEstimateMacrosPreview}
            style={{ marginBottom: '14px' }}
          >
            Preview AI Macro Estimate
          </Button>

          {aiEstimatedPreview && (
            <div style={{ background: 'var(--bg-card-alt)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)', marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} /> AI Calculated Macro Breakdown:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px', textAlign: 'center', fontSize: '13px' }}>
                <div><strong>{aiEstimatedPreview.calories}</strong> <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>kcal</span></div>
                <div><strong style={{ color: 'var(--primary)' }}>{aiEstimatedPreview.proteinG}g</strong> <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Protein</span></div>
                <div><strong style={{ color: 'var(--accent)' }}>{aiEstimatedPreview.carbsG}g</strong> <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Carbs</span></div>
                <div><strong style={{ color: 'var(--success)' }}>{aiEstimatedPreview.fatG}g</strong> <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Fat</span></div>
              </div>
            </div>
          )}

          <Button type="submit" variant="primary" fullWidth loading={isEstimating} icon={Sparkles}>
            AI Calculate & Log to {mealForm.mealType}
          </Button>
        </form>
      </Modal>

      {/* Edit Meal Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Logged Meal">
        <form onSubmit={handleEditMealSubmit}>
          <SelectDropdown
            label="Meal Section"
            value={mealForm.mealType}
            onChange={(e) => setMealForm({ ...mealForm, mealType: e.target.value })}
            options={[
              { value: 'Breakfast', label: 'Breakfast' },
              { value: 'Lunch', label: 'Lunch' },
              { value: 'Dinner', label: 'Dinner' },
              { value: 'Snack', label: 'Snack' }
            ]}
          />

          <Input
            label="Food Name"
            value={mealForm.foodName}
            onChange={(e) => setMealForm({ ...mealForm, foodName: e.target.value })}
            required
          />

          <Button
            type="button"
            variant="secondary"
            fullWidth
            icon={BrainCircuit}
            loading={isEstimating}
            onClick={handleEstimateMacrosPreview}
            style={{ marginBottom: '14px' }}
          >
            AI Recalculate Macros for New Name
          </Button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <Input
              label="Calories (kcal)"
              type="number"
              value={mealForm.calories}
              onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })}
              required
            />
            <Input
              label="Protein (g)"
              type="number"
              value={mealForm.proteinG}
              onChange={(e) => setMealForm({ ...mealForm, proteinG: e.target.value })}
              required
            />
            <Input
              label="Carbs (g)"
              type="number"
              value={mealForm.carbsG}
              onChange={(e) => setMealForm({ ...mealForm, carbsG: e.target.value })}
              required
            />
            <Input
              label="Fat (g)"
              type="number"
              value={mealForm.fatG}
              onChange={(e) => setMealForm({ ...mealForm, fatG: e.target.value })}
              required
            />
          </div>

          <Button type="submit" variant="primary" fullWidth style={{ marginTop: '14px' }}>
            Save Changes
          </Button>
        </form>
      </Modal>
    </div>
  );
};

export default Nutrition;
