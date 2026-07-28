import React, { useState } from 'react';
import Modal from './ui/Modal';
import { Input } from './ui/Input';
import SelectDropdown from './ui/SelectDropdown';
import Button from './ui/Button';
import { Plus, Trash2, ArrowUp, ArrowDown, Dumbbell } from 'lucide-react';

export const ManualWorkoutModal = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('Custom Strength Split');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [muscleGroup, setMuscleGroup] = useState('Chest & Shoulders');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [description, setDescription] = useState('Manually created workout routine');

  const [exercises, setExercises] = useState([
    {
      id: `ex_m_1`,
      name: 'Incline Dumbbell Press',
      muscleGroup: 'Chest',
      equipment: 'Dumbbell',
      sets: 4,
      reps: 10,
      weight: 20,
      rest: 60,
      notes: 'Keep elbows at 45 degree angle'
    },
    {
      id: `ex_m_2`,
      name: 'Standing Cable Flyes',
      muscleGroup: 'Chest',
      equipment: 'Cable',
      sets: 3,
      reps: 12,
      weight: 15,
      rest: 45,
      notes: 'Squeeze chest at peak contraction'
    }
  ]);

  const handleAddExercise = () => {
    const newEx = {
      id: `ex_m_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      name: 'Barbell Shoulder Press',
      muscleGroup: 'Shoulders',
      equipment: 'Barbell',
      sets: 3,
      reps: 10,
      weight: 30,
      rest: 60,
      notes: 'Drive bar straight overhead'
    };
    setExercises([...exercises, newEx]);
  };

  const handleRemoveExercise = (index) => {
    if (exercises.length <= 1) return;
    setExercises(exercises.filter((_, idx) => idx !== index));
  };

  const handleMoveExercise = (index, direction) => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= exercises.length) return;

    const list = [...exercises];
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setExercises(list);
  };

  const handleExerciseChange = (index, field, value) => {
    const list = [...exercises];
    list[index][field] = value;
    setExercises(list);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title,
      description,
      durationMinutes: Number(durationMinutes),
      muscleGroup,
      difficulty,
      exercises
    });

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="💪 Create Workout Manually">
      <form onSubmit={handleSubmit} style={{ maxHeight: '75vh', overflowY: 'auto', paddingRight: '4px' }}>
        <Input
          label="Workout Name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Upper Body Hypertrophy Split"
          required
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input
            label="Duration (Minutes)"
            type="number"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            required
          />
          <SelectDropdown
            label="Target Muscle Group"
            value={muscleGroup}
            onChange={(e) => setMuscleGroup(e.target.value)}
            options={[
              { value: 'Chest & Shoulders', label: 'Chest & Shoulders' },
              { value: 'Back & Biceps', label: 'Back & Biceps' },
              { value: 'Legs & Core', label: 'Legs & Core' },
              { value: 'Full Body', label: 'Full Body' },
              { value: 'Arms & Shoulders', label: 'Arms & Shoulders' }
            ]}
          />
        </div>

        {/* Exercises List Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0 12px' }}>
          <h4 style={{ fontSize: '14px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Dumbbell size={16} color="var(--primary)" /> Workout Exercises ({exercises.length})
          </h4>
          <Button type="button" size="sm" variant="secondary" icon={Plus} onClick={handleAddExercise}>
            Add Exercise
          </Button>
        </div>

        {/* Exercise Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
          {exercises.map((ex, idx) => (
            <div
              key={ex.id}
              style={{
                background: 'var(--bg-card-alt)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '14px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--primary)' }}>
                  Exercise #{idx + 1}
                </span>

                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveExercise(idx, 'up')}
                    style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer' }}
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === exercises.length - 1}
                    onClick={() => handleMoveExercise(idx, 'down')}
                    style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer' }}
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveExercise(idx)}
                    style={{ background: 'rgba(239, 68, 68, 0.15)', border: 'none', color: 'var(--danger)', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              <Input
                label="Exercise Name"
                value={ex.name}
                onChange={(e) => handleExerciseChange(idx, 'name', e.target.value)}
                required
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
                <Input
                  label="Sets"
                  type="number"
                  value={ex.sets}
                  onChange={(e) => handleExerciseChange(idx, 'sets', e.target.value)}
                  required
                />
                <Input
                  label="Reps"
                  type="number"
                  value={ex.reps}
                  onChange={(e) => handleExerciseChange(idx, 'reps', e.target.value)}
                  required
                />
                <Input
                  label="Weight (kg)"
                  type="number"
                  value={ex.weight}
                  onChange={(e) => handleExerciseChange(idx, 'weight', e.target.value)}
                />
                <Input
                  label="Rest (sec)"
                  type="number"
                  value={ex.rest}
                  onChange={(e) => handleExerciseChange(idx, 'rest', e.target.value)}
                  required
                />
              </div>

              <Input
                label="Notes / Coaching Cues"
                value={ex.notes}
                onChange={(e) => handleExerciseChange(idx, 'notes', e.target.value)}
                placeholder="e.g. Squeeze chest at peak"
              />
            </div>
          ))}
        </div>

        <Button type="submit" variant="primary" fullWidth icon={Dumbbell}>
          Save Manual Workout
        </Button>
      </form>
    </Modal>
  );
};

export default ManualWorkoutModal;
