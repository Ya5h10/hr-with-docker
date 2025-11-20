import React, { useState } from 'react';
import { X, Sliders } from 'lucide-react';

interface FunnelFiltersProps {
  onClose: () => void;
}

export const FunnelFilters: React.FC<FunnelFiltersProps> = ({ onClose }) => {
  const [scoreRange, setScoreRange] = useState<[number, number]>([0, 100]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [experienceRange, setExperienceRange] = useState<[number, number]>([0, 20]);

  // Mock data
  const availableSkills = ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'Docker'];
  const availableLocations = ['San Francisco, CA', 'New York, NY', 'Austin, TX', 'Seattle, WA', 'Boston, MA'];

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const toggleLocation = (location: string) => {
    setSelectedLocations((prev) =>
      prev.includes(location) ? prev.filter((l) => l !== location) : [...prev, location]
    );
  };

  const handleReset = () => {
    setScoreRange([0, 100]);
    setSelectedSkills([]);
    setSelectedLocations([]);
    setExperienceRange([0, 20]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5" />
          <h3 className="font-semibold">Filters</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-accent rounded"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Match Score Range */}
        <div>
          <label className="block text-sm font-medium mb-3">
            Match Score: {scoreRange[0]}% - {scoreRange[1]}%
          </label>
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max="100"
              value={scoreRange[0]}
              onChange={(e) => setScoreRange([Number(e.target.value), scoreRange[1]])}
              className="w-full"
            />
            <input
              type="range"
              min="0"
              max="100"
              value={scoreRange[1]}
              onChange={(e) => setScoreRange([scoreRange[0], Number(e.target.value)])}
              className="w-full"
            />
          </div>
        </div>

        {/* Skills */}
        <div>
          <label className="block text-sm font-medium mb-3">Skills</label>
          <div className="flex flex-wrap gap-2">
            {availableSkills.map((skill) => (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                className={`px-3 py-1.5 rounded-lg text-sm ${
                  selectedSkills.includes(skill)
                    ? 'bg-primary-600 text-white'
                    : 'bg-accent hover:bg-accent/80'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium mb-3">Location</label>
          <div className="space-y-2">
            {availableLocations.map((location) => (
              <label key={location} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedLocations.includes(location)}
                  onChange={() => toggleLocation(location)}
                  className="rounded"
                />
                <span className="text-sm">{location}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div>
          <label className="block text-sm font-medium mb-3">
            Experience: {experienceRange[0]} - {experienceRange[1]} years
          </label>
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max="20"
              value={experienceRange[0]}
              onChange={(e) =>
                setExperienceRange([Number(e.target.value), experienceRange[1]])
              }
              className="w-full"
            />
            <input
              type="range"
              min="0"
              max="20"
              value={experienceRange[1]}
              onChange={(e) =>
                setExperienceRange([experienceRange[0], Number(e.target.value)])
              }
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t">
        <button
          onClick={handleReset}
          className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground"
        >
          Reset All
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg text-sm hover:bg-accent"
          >
            Cancel
          </button>
          <button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm">
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

