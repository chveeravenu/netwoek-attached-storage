import { Home, Star, Clock, Share2, Trash2, HardDrive } from 'lucide-react';

export default function Sidebar({
  currentView,
  onViewChange,
  storageUsed,
  storageTotal,
}) {
  const menuItems = [
    { id: 'my-drive', label: 'My Drive', icon: Home },
    { id: 'shared', label: 'Shared with me', icon: Share2 },
    { id: 'recent', label: 'Recent', icon: Clock },
    { id: 'starred', label: 'Starred', icon: Star },
    { id: 'trash', label: 'Trash', icon: Trash2 },
  ];

  const usedGB = ((storageUsed || 0) / (1024 * 1024 * 1024)).toFixed(2);
  const totalGB = ((storageTotal || 0) / (1024 * 1024 * 1024)).toFixed(2);
  const percentage = storageTotal > 0 ? (storageUsed / storageTotal) * 100 : 0;

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-blue-600 p-2 rounded-lg">
            <HardDrive className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-800">Smart NAS</h1>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Storage</span>
          </div>

          <div className="mb-2">
            <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-300"
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
          </div>

          <p className="text-xs text-gray-600">
            {Number.isFinite(Number(usedGB)) ? usedGB : '0.00'} GB of {Number.isFinite(Number(totalGB)) ? totalGB : '0.00'} GB used
          </p>
        </div>
      </div>
    </div>
  );
}
