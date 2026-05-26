import React, { useState } from 'react';
import { Sun, Moon, Palette, Settings, X, RotateCcw } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle = () => {
  const { theme, customTheme, setTheme, updateCustomTheme, resetCustomTheme } = useTheme();
  const [showCustomizer, setShowCustomizer] = useState(false);

  const themes = [
    { id: 'light', name: 'Light', icon: Sun, description: 'Clean and bright interface' },
    { id: 'dark', name: 'Dark', icon: Moon, description: 'Easy on the eyes' },
    // { id: 'custom', name: 'Custom', icon: Palette, description: 'Personalize your experience' },
  ];

  const presetCustomThemes = [
    {
      name: 'Ocean Blue',
      theme: {
        primary: '#0EA5E9',
        secondary: '#64748B',
        accent: '#06B6D4',
        background: '#F0F9FF',
        surface: '#FFFFFF',
        text: '#0F172A',
        textSecondary: '#475569',
      }
    },
    {
      name: 'Forest Green',
      theme: {
        primary: '#059669',
        secondary: '#6B7280',
        accent: '#10B981',
        background: '#F0FDF4',
        surface: '#FFFFFF',
        text: '#064E3B',
        textSecondary: '#374151',
      }
    },
    {
      name: 'Sunset Orange',
      theme: {
        primary: '#EA580C',
        secondary: '#78716C',
        accent: '#F97316',
        background: '#FFF7ED',
        surface: '#FFFFFF',
        text: '#9A3412',
        textSecondary: '#57534E',
      }
    },
    {
      name: 'Purple Haze',
      theme: {
        primary: '#7C3AED',
        secondary: '#6B7280',
        accent: '#8B5CF6',
        background: '#FAF5FF',
        surface: '#FFFFFF',
        text: '#581C87',
        textSecondary: '#4B5563',
      }
    }
  ];

  const handleColorChange = (property: keyof typeof customTheme, value: string) => {
    updateCustomTheme({ [property]: value });
  };

  const applyPreset = (preset: typeof presetCustomThemes[0]) => {
    updateCustomTheme(preset.theme);
  };

  return (
    <div className="relative">
      {/* Theme Toggle Button */}
      <div className="flex items-center bg-white dark:bg-gray-800 custom:bg-custom-surface rounded-lg border border-gray-200 dark:border-gray-700 custom:border-gray-300 p-1">
        {themes.map((themeOption) => {
          const Icon = themeOption.icon;
          const isActive = theme === themeOption.id;
          
          return (
            <button
              key={themeOption.id}
              onClick={() => setTheme(themeOption.id as any)}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 custom:bg-custom-primary custom:text-white'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 custom:text-custom-text-secondary custom:hover:text-custom-text'
              }`}
              title={themeOption.description}
            >
              <Icon className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">{themeOption.name}</span>
            </button>
          );
        })}
        
        {/* Customizer Button */}
        {/* {theme === 'custom' && (
          <button
            onClick={() => setShowCustomizer(!showCustomizer)}
            className="ml-2 p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 custom:text-custom-text-secondary custom:hover:text-custom-text rounded-md transition-colors"
            title="Customize theme"
          >
            <Settings className="w-4 h-4" />
          </button>
        )} */}
      </div>

      {/* Theme Customizer Modal */}
      {showCustomizer && theme === 'custom' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black bg-opacity-50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="bg-white dark:bg-gray-800 custom:bg-custom-surface rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 custom:border-gray-300">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white custom:text-custom-text">
                  Customize Theme
                </h3>
                <button
                  onClick={() => setShowCustomizer(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 custom:text-custom-text-secondary custom:hover:text-custom-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Preset Themes */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white custom:text-custom-text mb-3">
                  Quick Presets
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {presetCustomThemes.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => applyPreset(preset)}
                      className="p-3 border border-gray-200 dark:border-gray-700 custom:border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 custom:hover:bg-gray-100 transition-colors text-left"
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: preset.theme.primary }}
                        />
                        <span className="text-sm font-medium text-gray-900 dark:text-white custom:text-custom-text">
                          {preset.name}
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        {Object.values(preset.theme).slice(0, 4).map((color, index) => (
                          <div
                            key={index}
                            className="w-3 h-3 rounded"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Customization */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white custom:text-custom-text">
                    Custom Colors
                  </h4>
                  <button
                    onClick={resetCustomTheme}
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 custom:text-custom-primary flex items-center"
                  >
                    <RotateCcw className="w-3 h-3 mr-1" />
                    Reset
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(customTheme).map(([key, value]) => (
                    <div key={key}>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 custom:text-custom-text-secondary mb-1 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="color"
                          value={value}
                          onChange={(e) => handleColorChange(key as keyof typeof customTheme, e.target.value)}
                          className="w-8 h-8 border border-gray-300 dark:border-gray-600 custom:border-gray-400 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => handleColorChange(key as keyof typeof customTheme, e.target.value)}
                          className="flex-1 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 custom:border-gray-400 rounded focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 custom:bg-custom-surface dark:text-white custom:text-custom-text"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white custom:text-custom-text mb-3">
                  Preview
                </h4>
                <div 
                  className="p-4 rounded-lg border"
                  style={{
                    backgroundColor: customTheme.surface,
                    borderColor: customTheme.secondary + '40',
                    color: customTheme.text
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h5 
                      className="font-medium"
                      style={{ color: customTheme.primary }}
                    >
                      Sample Card
                    </h5>
                    <button
                      className="px-3 py-1 rounded text-sm font-medium"
                      style={{
                        backgroundColor: customTheme.primary,
                        color: customTheme.surface
                      }}
                    >
                      Action
                    </button>
                  </div>
                  <p 
                    className="text-sm mb-2"
                    style={{ color: customTheme.textSecondary }}
                  >
                    This is how your custom theme will look in the application.
                  </p>
                  <div 
                    className="inline-flex items-center px-2 py-1 rounded text-xs"
                    style={{
                      backgroundColor: customTheme.accent + '20',
                      color: customTheme.accent
                    }}
                  >
                    Accent Color
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 custom:border-gray-300 flex justify-end">
              <button
                onClick={() => setShowCustomizer(false)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;
