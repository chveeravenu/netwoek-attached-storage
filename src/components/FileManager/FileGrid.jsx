import {
  Folder,
  File,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  MoreVertical,
  Download,
  Trash2,
  Share2,
  Edit,
  Star,
} from 'lucide-react';
import { useState } from 'react';

export default function FileGrid({ items, viewMode, currentView, onItemClick, onItemAction }) {
  const [contextMenu, setContextMenu] = useState(null);
  const starredIds = JSON.parse(localStorage.getItem('starred') || '[]');

  const getFileIcon = (mimeType) => {
    if (!mimeType) return File;
    if (mimeType.startsWith('image/')) return FileImage;
    if (mimeType.startsWith('video/')) return FileVideo;
    if (mimeType.startsWith('audio/')) return FileAudio;
    if (mimeType.includes('text') || mimeType.includes('document')) return FileText;
    return File;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleContextMenu = (e, item) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, item });
  };

  const handleAction = (action) => {
    if (contextMenu) {
      onItemAction(action, contextMenu.item);
      setContextMenu(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <Folder className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">No files or folders</p>
          <p className="text-sm">Upload files or create folders to get started</p>
        </div>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map((item) => {
            const Icon =
              item.type === 'folder' ? Folder : getFileIcon(item.mime_type);

            const isStarred = starredIds.includes(item.id);

            return (
              <div
                key={item.id}
                onClick={() => onItemClick(item)}
                onContextMenu={(e) => handleContextMenu(e, item)}
                className="group bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 transition cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {isStarred && (
                        <Star className="w-4 h-4 text-yellow-500 mr-2" />
                      )}
                    </div>
                  <Icon
                    className={`w-10 h-10 ${
                      item.type === 'folder'
                        ? 'text-blue-500'
                        : 'text-gray-400'
                    }`}
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleContextMenu(e, item);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-100 rounded transition"
                  >
                    <MoreVertical className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                <p
                  className="text-sm font-medium text-gray-800 truncate"
                  title={item.name}
                >
                  {item.name}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {item.type === 'file'
                    ? formatFileSize(item.size)
                    : 'Folder'}
                </p>
              </div>
            );
          })}
        </div>

        {contextMenu && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setContextMenu(null)}
            />
            <div
              className="fixed bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 w-48"
              style={{ top: contextMenu.y, left: contextMenu.x }}
            >
              <button
                onClick={() => handleAction('download')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
              >
                <Download className="w-4 h-4" />
                Download
              </button>

              <button
                onClick={() => handleAction('rename')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
              >
                <Edit className="w-4 h-4" />
                Rename
              </button>

              <button
                onClick={() => handleAction('share')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>

              <button
                onClick={() => handleAction('star')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
              >
                <Star className="w-4 h-4" />
                Add to starred
              </button>

              {currentView === 'trash' && (
                <button
                  onClick={() => handleAction('restore')}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
                >
                  <Download className="w-4 h-4" />
                  Restore
                </button>
              )}

              <div className="border-t border-gray-200 my-1" />

              <button
                onClick={() => handleAction('delete')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </>
        )}
      </>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                Name
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                Modified
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                Size
              </th>
              <th className="w-12"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {items.map((item) => {
              const Icon =
                item.type === 'folder'
                  ? Folder
                  : getFileIcon(item.mime_type);

              const isStarred = starredIds.includes(item.id);

              return (
                <tr
                  key={item.id}
                  onClick={() => onItemClick(item)}
                  onContextMenu={(e) => handleContextMenu(e, item)}
                  className="hover:bg-gray-50 cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-6 h-6 ${
                          item.type === 'folder'
                            ? 'text-blue-500'
                            : 'text-gray-400'
                        }`}
                      />
                      <span className="text-sm font-medium text-gray-800">
                        {item.name}
                      </span>
                      {isStarred && (
                        <Star className="w-4 h-4 text-yellow-500 ml-2" />
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatDate(item.updated_at)}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.type === 'file'
                      ? formatFileSize(item.size)
                      : '—'}
                  </td>

                  <td className="px-6 py-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleContextMenu(e, item);
                      }}
                      className="p-1 hover:bg-gray-100 rounded transition"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-600" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {contextMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setContextMenu(null)}
          />
          <div
            className="fixed bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 w-48"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            <button
              onClick={() => handleAction('download')}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
            >
              <Download className="w-4 h-4" />
              Download
            </button>

            <button
              onClick={() => handleAction('rename')}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
            >
              <Edit className="w-4 h-4" />
              Rename
            </button>

            <button
              onClick={() => handleAction('share')}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>

            <button
              onClick={() => handleAction('star')}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3"
            >
              <Star className="w-4 h-4" />
              Add to starred
            </button>

            <div className="border-t border-gray-200 my-1" />

            <button
              onClick={() => handleAction('delete')}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-3 text-red-600"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </>
      )}
    </>
  );
}
