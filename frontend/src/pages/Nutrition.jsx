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
import GroceryListWidget from '../components/GroceryListWidget';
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
  Trash2,
  ShoppingBag,
  Filter,
  Flame,
  Droplet
} from 'lucide-react';

export const Nutrition = () => {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('tracker'); // 'tracker' | 'builder' | 'grocery' | 'calendar'
  const [nutritionData, setNutritionData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Multi-Day Groq AI Program Generator Parameters
  const [goal, setGoal] = useState('Muscle Gain');
  const [nutritionDurationDays, setNutritionDurationDays] = useState('14'); // 1, 3, 5, 7, 14, 21, 30, custom
  const [customDays, setCustomDays] = useState('12');
  const [dietType, setDietType] = useState('Vegetarian');
  const [cuisine, setCuisine] = useState('South Indian');
  const [budget, setBudget] = useState('Medium');
  const [calorieTarget, setCalorieTarget] = useState(2800);
  const [proteinTarget, setProteinTarget] = useState(165);
  const [generating, setGenerating] = useState(false);

  // Multi-Day Program & Grocery List States
  const [activeMultiDayProgram, setActiveMultiDayProgram] = useState(null);
  const [calendarSchedule, setCalendarSchedule] = useState([]);
  const [groceryData, setGroceryData] = useState({});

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

  // Live Pre-Generation Estimates Calculation
  const actualDays = nutritionDurationDays === 'custom' ? Number(customDays) || 7 : Number(nutritionDurationDays);
  const estimatedMealsCount = actualDays * 4;
  const estimatedWaterLiters = Math.round(actualDays * 3.5);

  const fetchNutritionData = async () => {
    setLoading(true);
    try {
      const nutRes = await apiService.fetchApi('/nutrition/summary').catch(() => null);
      if (nutRes) {
        setNutritionData(nutRes.data);
        if (nutRes.data?.activeProgram) {
          setActiveMultiDayProgram(nutRes.data.activeProgram);
          if (nutRes.data.activeProgram.groceryList) setGroceryData(nutRes.data.activeProgram.groceryList);
        }
      }
    } catch (err) {
      addToast('Failed to load nutrition data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCalendarAndGrocery = async () => {
    try {
      const [calRes, grocRes] = await Promise.all([
        apiService.fetchApi('/nutrition/calendar').catch(() => null),
        apiService.fetchApi('/nutrition/grocery-list').catch(() => null)
      ]);

      if (calRes?.data) setCalendarSchedule(calRes.data);
      if (grocRes?.data) setGroceryData(grocRes.data);
    } catch (err) {}
  };

  useEffect(() => {
    fetchNutritionData();
    fetchCalendarAndGrocery();
  }, []);

  const handleGenerateGroqMultiDayNutrition = async (e) => {
    if (e) e.preventDefault();
    setGenerating(true);
    try {
      const res = await apiService.fetchApi('/nutrition/generate-plan', {
        method: 'POST',
        body: JSON.stringify({
          goal,
          nutritionDurationDays: actualDays,
          dietType,
          cuisine,
          budget,
          calorieTarget: Number(calorieTarget),
          proteinTarget: Number(proteinTarget)
        })
      });

      const progData = res.data;
      setActiveMultiDayProgram(progData);
      if (progData.groceryList) setGroceryData(progData.groceryList);
      if (progData.schedule) setCalendarSchedule(progData.schedule);

      addToast(`⚡ Groq AI ${actualDays}-Day Nutrition Plan & Grocery List generated!`, 'success');
      setActiveTab('grocery');
    } catch (err) {
      addToast(err.message || 'Failed to generate AI nutrition plan', 'error');
    } finally {
      setGenerating(false);
    }
  };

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
      addToast('🤖 AI calculated macro estimate!', 'success');
    } catch (err) {
      addToast('Failed to estimate macros', 'error');
    } finally {
      setIsEstimating(false);
    }
  };

  const handleLogMealSubmit = async (e) => {
    e.preventDefault();
    if (!mealForm.foodName.trim()) return;

    setIsEstimating(true);
    try {
      await apiService.fetchApi('/nutrition/log-meal', {
        method: 'POST',
        body: JSON.stringify(mealForm)
      });
      addToast(`Logged "${mealForm.foodName}" to ${mealForm.mealType}!`, 'success');
      setIsLogMealOpen(false);
      fetchNutritionData();
    } catch (err) {
      addToast('Failed to log meal', 'error');
    } finally {
      setIsEstimating(false);
    }
  };

  const handleEditMealSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiService.fetchApi(`/nutrition/meals/${editingMealId}`, {
        method: 'PUT',
        body: JSON.stringify(mealForm)
      });
      addToast('Meal updated successfully!', 'success');
      setIsEditModalOpen(false);
      fetchNutritionData();
    } catch (err) {
      addToast('Failed to update meal', 'error');
    }
  };

  const handleDeleteMeal = async (id) => {
    if (!window.confirm('Delete this logged meal item?')) return;
    try {
      await apiService.fetchApi(`/nutrition/meals/${id}`, { method: 'DELETE' });
      addToast('Meal deleted', 'info');
      fetchNutritionData();
    } catch (err) {
      addToast('Failed to delete meal', 'error');
    }
  };

  const handleLogWaterQuick = async (amountMl = 250) => {
    try {
      await apiService.fetchApi('/nutrition/log-water', {
        method: 'POST',
        body: JSON.stringify({ amountMl })
      });
      addToast(`Logged ${amountMl}ml of water!`, 'success');
      fetchNutritionData();
    } catch (err) {}
  };

  const mealsList = nutritionData?.meals || [];
  const macros = nutritionData?.macros || {
    calories: { current: 1850, target: 2400, unit: 'kcal' },
    protein: { current: 145, target: 180, unit: 'g' },
    carbs: { current: 210, target: 260, unit: 'g' },
    fat: { current: 55, target: 75, unit: 'g' }
  };

  return (
    <div style={{ width: '100%', padding: '24px 24px 80px' }} className="page-fade-enter">
      {/* Header Bar & View Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            <Sparkles size={14} /> MULTI-DAY AI NUTRITION PROGRAM BUILDER
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '800' }}>AI Nutrition Planner & Grocery System</h1>
        </div>

        {/* View Mode Controls */}
        <div style={{ display: 'flex', background: 'var(--bg-card-alt)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setActiveTab('tracker')}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'tracker' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'tracker' ? '#000' : 'var(--text-muted)',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Apple size={14} /> Daily Macro Tracker
          </button>

          <button
            onClick={() => setActiveTab('builder')}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'builder' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'builder' ? '#000' : 'var(--text-muted)',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Sparkles size={14} /> AI Program Builder
          </button>

          <button
            onClick={() => {
              setActiveTab('grocery');
              fetchCalendarAndGrocery();
            }}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'grocery' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'grocery' ? '#000' : 'var(--text-muted)',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ShoppingBag size={14} /> Grocery List
          </button>
        </div>
      </div>

      {/* VIEW 1: DAILY MACRO TRACKER */}
      {activeTab === 'tracker' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Active Program Header Banner */}
          {activeMultiDayProgram && (
            <GlassCard style={{ padding: '16px 20px', background: 'linear-gradient(135deg, rgba(245, 196, 0, 0.12), rgba(16, 16, 16, 0.95))', border: '1px solid var(--primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase' }}>
                  ACTIVE {activeMultiDayProgram.totalDays || actualDays}-DAY NUTRITION PROGRAM
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: '900', color: '#fff', margin: '2px 0' }}>
                  {activeMultiDayProgram.planTitle || `${actualDays}-Day ${goal} Nutrition Plan`}
                </h4>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Target: {activeMultiDayProgram.dailyCalories || calorieTarget} kcal • Protein: {activeMultiDayProgram.dailyProtein || proteinTarget}g • Hydration: {activeMultiDayProgram.waterGoal || '3.5 L'}
                </div>
              </div>
              <Button size="sm" variant="secondary" icon={ShoppingBag} onClick={() => setActiveTab('grocery')}>
                View Grocery List
              </Button>
            </GlassCard>
          )}

          {/* Macro Progress Rings */}
          <GlassCard style={{ padding: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <ProgressRing current={macros.calories.current} target={macros.calories.target} size={140} color="var(--primary)" label="Calories (kcal)" />
                <div style={{ marginTop: '10px', fontSize: '13px', fontWeight: '800' }}>
                  {macros.calories.target - macros.calories.current > 0 ? `${macros.calories.target - macros.calories.current} kcal remaining` : 'Target Achieved! 🎉'}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '800', marginBottom: '4px' }}>
                    <span>Protein ({macros.protein.current}g / {macros.protein.target}g)</span>
                    <span style={{ color: 'var(--primary)' }}>{Math.round((macros.protein.current / macros.protein.target) * 100)}%</span>
                  </div>
                  <div style={{ height: '8px', borderRadius: '4px', background: 'var(--bg-card-alt)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (macros.protein.current / macros.protein.target) * 100)}%`, background: 'var(--primary)' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '800', marginBottom: '4px' }}>
                    <span>Carbs ({macros.carbs.current}g / {macros.carbs.target}g)</span>
                    <span style={{ color: 'var(--accent)' }}>{Math.round((macros.carbs.current / macros.carbs.target) * 100)}%</span>
                  </div>
                  <div style={{ height: '8px', borderRadius: '4px', background: 'var(--bg-card-alt)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (macros.carbs.current / macros.carbs.target) * 100)}%`, background: 'var(--accent)' }} />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '800', marginBottom: '4px' }}>
                    <span>Fat ({macros.fat.current}g / {macros.fat.target}g)</span>
                    <span style={{ color: 'var(--success)' }}>{Math.round((macros.fat.current / macros.fat.target) * 100)}%</span>
                  </div>
                  <div style={{ height: '8px', borderRadius: '4px', background: 'var(--bg-card-alt)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, (macros.fat.current / macros.fat.target) * 100)}%`, background: 'var(--success)' }} />
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Meals List & Action Triggers */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Today's Logged Meals</h3>
            <Button size="sm" variant="primary" icon={Plus} onClick={() => handleOpenAiModal('Breakfast')}>
              + Log Food with AI
            </Button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((type) => {
              const categoryMeals = mealsList.filter((m) => m.mealType === type);

              return (
                <GlassCard key={type} style={{ padding: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--primary)' }}>{type}</h4>
                    <Button size="xs" variant="ghost" icon={Plus} onClick={() => handleOpenAiModal(type)}>
                      Add
                    </Button>
                  </div>

                  {categoryMeals.length === 0 ? (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic', padding: '8px 0' }}>
                      No {type.toLowerCase()} logged yet
                    </div>
                  ) : (
                    categoryMeals.map((m) => (
                      <div key={m.id} style={{ background: 'var(--bg-card-alt)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff' }}>{m.foodName}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {m.calories} kcal • P: {m.proteinG}g • C: {m.carbsG}g • F: {m.fatG}g
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button onClick={() => handleOpenEditModal(m)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Pencil size={13} /></button>
                          <button onClick={() => handleDeleteMeal(m.id)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={13} /></button>
                        </div>
                      </div>
                    ))
                  )}
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: MULTI-DAY NUTRITION PROGRAM BUILDER */}
      {activeTab === 'builder' && (
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <GlassCard style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={18} color="var(--primary)" /> Groq AI Multi-Day Nutrition Parameters
            </h3>

            <form onSubmit={handleGenerateGroqMultiDayNutrition}>
              {/* NEW PARAMETER: Nutrition Plan Duration (Days) */}
              <div style={{ background: 'rgba(245, 196, 0, 0.1)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)', marginBottom: '16px' }}>
                <SelectDropdown
                  label="Nutrition Plan Duration (Days)"
                  value={nutritionDurationDays}
                  onChange={(e) => setNutritionDurationDays(e.target.value)}
                  options={[
                    { value: '1', label: '1 Day Quick Meal Plan' },
                    { value: '3', label: '3 Days Meal Plan' },
                    { value: '5', label: '5 Days Workweek Meal Plan' },
                    { value: '7', label: '7 Days Complete Week Plan' },
                    { value: '14', label: '14 Days Bi-Weekly Plan (Recommended)' },
                    { value: '21', label: '21 Days Habit Transformation Plan' },
                    { value: '30', label: '30 Days Full Monthly Nutrition Plan' },
                    { value: 'custom', label: 'Custom Duration Days...' }
                  ]}
                />

                {nutritionDurationDays === 'custom' && (
                  <Input
                    label="Enter Custom Duration (Days)"
                    type="number"
                    min="1"
                    max="60"
                    value={customDays}
                    onChange={(e) => setCustomDays(e.target.value)}
                    required
                  />
                )}

                {/* Pre-Generation Breakdown Live Estimates */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '12px', fontWeight: '800', color: '#fff' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    🥗 <strong>{estimatedMealsCount}</strong> Planned Meals
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--blue-accent)' }}>
                    💧 <strong>{estimatedWaterLiters}L</strong> Hydration Goal
                  </span>
                </div>
              </div>

              <SelectDropdown
                label="Fitness & Body Goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                options={[
                  { value: 'Muscle Gain', label: 'Muscle Gain (Hypertrophy)' },
                  { value: 'Lose Fat', label: 'Fat Loss & Deficit' },
                  { value: 'Lean Bulk', label: 'Lean Bulk' },
                  { value: 'Endurance', label: 'Endurance & Performance' }
                ]}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <SelectDropdown label="Diet Preference" value={dietType} onChange={(e) => setDietType(e.target.value)} options={[{ value: 'Vegetarian', label: 'Vegetarian' }, { value: 'Non-Vegetarian', label: 'Non-Vegetarian' }, { value: 'Vegan', label: 'Vegan' }, { value: 'Keto', label: 'Keto' }]} />
                <SelectDropdown label="Cuisine Preference" value={cuisine} onChange={(e) => setCuisine(e.target.value)} options={[{ value: 'South Indian', label: 'South Indian' }, { value: 'North Indian', label: 'North Indian' }, { value: 'Mediterranean', label: 'Mediterranean' }, { value: 'Continental', label: 'Continental' }]} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <Input label="Target Calories (kcal)" type="number" value={calorieTarget} onChange={(e) => setCalorieTarget(e.target.value)} required />
                <Input label="Target Protein (g)" type="number" value={proteinTarget} onChange={(e) => setProteinTarget(e.target.value)} required />
              </div>

              <SelectDropdown label="Budget" value={budget} onChange={(e) => setBudget(e.target.value)} options={[{ value: 'Low', label: 'Budget Friendly' }, { value: 'Medium', label: 'Moderate' }, { value: 'High', label: 'Premium / Organic' }]} />

              <Button type="submit" variant="primary" fullWidth loading={generating} icon={Sparkles} style={{ marginTop: '14px' }}>
                Generate {actualDays}-Day AI Plan & Grocery List
              </Button>
            </form>
          </GlassCard>
        </div>
      )}

      {/* VIEW 3: AUTOMATED CATEGORIZED GROCERY LIST */}
      {activeTab === 'grocery' && <GroceryListWidget groceryData={groceryData} />}

      {/* AI Log Meal Modal */}
      <Modal isOpen={isLogMealOpen} onClose={() => setIsLogMealOpen(false)} title={`Log Meal with AI — ${mealForm.mealType}`}>
        <form onSubmit={handleLogMealSubmit}>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <Input label="Calories (kcal)" type="number" value={mealForm.calories} onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })} required />
            <Input label="Protein (g)" type="number" value={mealForm.proteinG} onChange={(e) => setMealForm({ ...mealForm, proteinG: e.target.value })} required />
            <Input label="Carbs (g)" type="number" value={mealForm.carbsG} onChange={(e) => setMealForm({ ...mealForm, carbsG: e.target.value })} required />
            <Input label="Fat (g)" type="number" value={mealForm.fatG} onChange={(e) => setMealForm({ ...mealForm, fatG: e.target.value })} required />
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
