import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ path, onNavigate }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <button
        onClick={() => onNavigate(null)}
        className="flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 transition"
      >
        <Home className="w-4 h-4" />
        <span>My Drive</span>
      </button>

      {path.map((folder) => (
        <div key={folder.id} className="flex items-center gap-2">
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <button
            onClick={() => onNavigate(folder.id)}
            className="px-2 py-1 rounded hover:bg-gray-100 transition"
          >
            {folder.name}
          </button>
        </div>
      ))}
    </div>
  );
}
