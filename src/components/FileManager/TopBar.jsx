import { Search, Grid3x3, List, LogOut, User, Menu } from 'lucide-react';

export default function TopBar({
  searchQuery,
  onSearchChange,
  viewMode,
  onViewModeChange,
  onLogout,
  onToggleSidebar,
}) {
  const userName = localStorage.getItem('username');
  const username = userName ? userName : 'User';

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1 max-w-2xl">
          <button onClick={onToggleSidebar} className="md:hidden p-2 rounded hover:bg-gray-100">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search in Drive"
              className="w-full pl-10 pr-4 py-2 border rounded-lg"
            />
          </div>
          </div>
        </div>

        <div className="flex items-center gap-4 ml-6">
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button onClick={() => onViewModeChange('grid')}>
              <Grid3x3 className="w-5 h-5" />
            </button>
            <button onClick={() => onViewModeChange('list')}>
              <List className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3 pl-4 border-l">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-medium">{username}</span>
            </div>

            {/* 🔥 ONLY CALL onLogout */}
            <button onClick={onLogout} title="Sign out">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
