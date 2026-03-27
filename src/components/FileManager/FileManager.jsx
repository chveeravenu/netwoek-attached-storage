import { useState, useEffect } from "react";
import { FolderPlus } from "lucide-react";
import api from "../../api/api";

import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import Breadcrumb from "./Breadcrumb";
import FileGrid from "./FileGrid";
import UploadButton from "./UploadButton";
import CreateFolderModal from "./CreateFolderModal";
import RenameModal from "./RenameModal";
import ShareModal from "./ShareModal";
import DeleteModal from "./DeleteModal";

export default function FileManager({ onLogout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentPath, setCurrentPath] = useState(null);
  const [folderPath, setFolderPath] = useState([]);

  const [viewMode, setViewMode] = useState("grid");
  const [currentView, setCurrentView] = useState("my-drive");
  const [searchQuery, setSearchQuery] = useState("");
  const [storageUsed, setStorageUsed] = useState(0);
  const [storageTotal, setStorageTotal] = useState(0);
  const [showSidebar, setShowSidebar] = useState(true);

  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);

  // 🚫 NO AUTO LOGOUT HERE
  // 🚫 NO useEffect calling onLogout

  // 📂 LOAD FILES / FOLDERS
  const loadItems = async (path = null) => {
    try {
      setLoading(true);
      setError(null);

      const res = await api.get("/items", {
        params: path ? { path } : {},
      });

      const formatted = res.data.map((item) => ({
        id: item.path,
        name: item.name,
        type: item.type,
        size: item.size,
        path: item.path,
        updated_at: item.updated_at,
        mime_type: item.mime_type,
      }));

      setItems(formatted);
    } catch (err) {
      if (err.response?.status === 401) {
        // 🔐 ONLY PLACE WHERE LOGOUT IS ALLOWED
        onLogout();
      } else {
        setError(
          err.response?.data?.error ||
            "Unable to load files. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // initial load
  useEffect(() => {
    loadItems();
  }, []);

  // fetch storage info
  const loadStorage = async () => {
    try {
      const res = await api.get('/storage');
      setStorageUsed(Number(res.data.used) || 0);
      setStorageTotal(Number(res.data.total) || 0);
    } catch (e) {
      console.error('Failed to fetch storage', e);
    }
  };

  useEffect(() => {
    loadStorage();
  }, []);

  // 📁 OPEN FOLDER
  const handleItemClick = (item) => {
    if (item.type !== "folder") return;

    setCurrentPath(item.path);
    setFolderPath((prev) => [...prev, { id: item.path, name: item.name }]);
    loadItems(item.path);
  };

  // 🧭 BREADCRUMB
  const handleNavigate = (path) => {
    if (!path) {
      setCurrentPath(null);
      setFolderPath([]);
      loadItems();
      return;
    }

    const index = folderPath.findIndex((f) => f.id === path);
    const newPath = folderPath.slice(0, index + 1);

    setFolderPath(newPath);
    setCurrentPath(path);
    loadItems(path);
  };

  // handle view changes from sidebar
  const handleViewChange = async (view) => {
    setCurrentView(view);
    setCurrentPath(null);
    setFolderPath([]);
    setError(null);

    try {
      setLoading(true);
      if (view === 'trash') {
        const res = await api.get('/trash');
        setItems(res.data.map(i=>({
          id: i.path, name: i.name, type: i.type, size: i.size, path: i.path, updated_at: i.updated_at, mime_type: i.mime_type
        })));
      } else {
        await loadItems();
      }
    } catch (err) {
      console.error('Failed to load view', err);
      setError(err.response?.data?.error || 'Failed to load view');
    } finally {
      setLoading(false);
    }
  };

  // ➕ CREATE FOLDER
  const handleCreateFolder = async (name) => {
    try {
      await api.post("/folder", {
        name,
        path: currentPath,
      });
      loadItems(currentPath);
    } catch {
      setError("Failed to create folder");
    }
  };

  // ⬆️ UPLOAD FILES
  const handleFileUpload = async (files) => {
    try {
      for (let file of files) {
        const formData = new FormData();
        formData.append("file", file);
        if (currentPath) formData.append("path", currentPath);

        await api.post("/upload", formData);
      }
      loadItems(currentPath);
    } catch {
      setError("File upload failed");
    }
  };

  // ⚙️ CONTEXT ACTIONS
  const handleItemAction = (action, item) => {
    setSelectedItem(item);
    if (action === "delete") setShowDeleteModal(true);
    if (action === "rename") setShowRenameModal(true);
    if (action === "share") setShowShareModal(true);
    if (action === 'download') {
      // download immediately
      (async () => {
        try {
          const res = await api.get('/download', { params: { path: item.path }, responseType: 'blob' });
          const url = window.URL.createObjectURL(new Blob([res.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', item.name);
          document.body.appendChild(link);
          link.click();
          link.parentNode.removeChild(link);
          window.URL.revokeObjectURL(url);
        } catch (e) {
          setError('Download failed');
        }
      })();
    }

    if (action === 'star') {
      const starred = JSON.parse(localStorage.getItem('starred') || '[]');
      const exists = starred.includes(item.id);
      const next = exists ? starred.filter((s) => s !== item.id) : [...starred, item.id];
      localStorage.setItem('starred', JSON.stringify(next));
      // trigger re-render
      setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it } : it)));
    }

    if (action === 'restore') {
      (async () => {
        try {
          await api.post('/restore', { path: item.path });
          // reload trash view
          handleViewChange('trash');
        } catch (e) {
          setError('Restore failed');
        }
      })();
    }
  };

  // ✏️ RENAME
  const handleRename = async (newName) => {
    try {
      await api.put("/rename", {
        old: selectedItem.path,
        new:
          selectedItem.path.substring(
            0,
            selectedItem.path.lastIndexOf("/")
          ) + "/" + newName,
      });
      loadItems(currentPath);
    } catch {
      setError("Rename failed");
    }
  };

  // 🗑 DELETE
  const handleDelete = async () => {
    try {
      await api.delete(`/delete?path=${encodeURIComponent(selectedItem.path)}`);
      setShowDeleteModal(false);
      setSelectedItem(null);
      loadItems(currentPath);
    } catch {
      setError("Delete failed");
    }
  };

  const getDisplayedItems = () => {
    if (currentView === 'recent') {
      return [...items].sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));
    }

    if (currentView === 'starred') {
      const starred = JSON.parse(localStorage.getItem('starred') || '[]');
      return items.filter((i) => starred.includes(i.id));
    }

    if (currentView === 'shared') {
      // placeholder: no server-side shared metadata yet
      return [];
    }

    return items;
  };

  const displayed = getDisplayedItems();

  return (
    <div className="flex h-screen bg-gray-50">
      <div className={`${showSidebar ? '' : 'hidden'} md:block`}>
        <Sidebar
          currentView={currentView}
          onViewChange={handleViewChange}
          storageUsed={storageUsed}
          storageTotal={storageTotal}
        />
      </div>

      <div className="flex-1 flex flex-col">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onLogout={onLogout}
          onToggleSidebar={() => setShowSidebar((s) => !s)}
        />

            <div className="flex-1 p-6 overflow-auto">
          <div className="flex items-center justify-between mb-4">
            <Breadcrumb path={folderPath} onNavigate={handleNavigate} />

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCreateFolderModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition"
              >
                <FolderPlus className="w-4 h-4 text-gray-700" />
                <span className="text-sm font-medium">New Folder</span>
              </button>

              <UploadButton onFileSelect={handleFileUpload} />
            </div>
          </div>

          {loading ? (
            <p className="text-center text-gray-500">Loading...</p>
          ) : error ? (
            <div className="bg-red-50 text-red-700 px-6 py-4 rounded-lg text-center">
              {error}
            </div>
          ) : (
            <FileGrid
              items={displayed}
              viewMode={viewMode}
              currentView={currentView}
              onItemClick={handleItemClick}
              onItemAction={handleItemAction}
            />
          )}
        </div>
      </div>

      {showCreateFolderModal && (
        <CreateFolderModal
          onClose={() => setShowCreateFolderModal(false)}
          onCreateFolder={handleCreateFolder}
        />
      )}

      {showRenameModal && selectedItem && (
        <RenameModal
          currentName={selectedItem.name}
          onClose={() => setShowRenameModal(false)}
          onRename={handleRename}
        />
      )}

      {showShareModal && selectedItem && (
        <ShareModal
          itemName={selectedItem.name}
          itemId={selectedItem.id}
          onClose={() => setShowShareModal(false)}
          onShare={() => {}}
        />
      )}

      {showDeleteModal && selectedItem && (
        <DeleteModal
          itemName={selectedItem.name}
          itemType={selectedItem.type}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
