
import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Film, 
  Tv, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  X,
  TrendingUp,
  Download,
  Calendar,
  Menu
} from 'lucide-react';
import { MediaItem } from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  items: MediaItem[];
  onEdit: (item: MediaItem) => void;
  onDelete: (id: string) => void;
  onUpload: () => void;
  theme: 'red' | 'blue';
}

const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, items, onEdit, onDelete, onUpload, theme }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'content'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'movie' | 'series'>('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const isRed = theme === 'red';
  const activeTabBg = isRed ? 'bg-red-600' : 'bg-blue-600';
  const logoText = isRed ? 'text-red-600' : 'text-blue-600';
  const iconColor = isRed ? 'text-red-500' : 'text-blue-500';

  // Dashboard Stats
  const stats = useMemo(() => {
    // Label "Total Views" now shows total downloads
    const totalDownloads = items.reduce((acc, item) => acc + (item.downloads || 0), 0);
    const totalMovies = items.filter(i => i.type === 'movie').length;
    const totalSeries = items.filter(i => i.type === 'series').length;
    
    // Sort by downloads descending
    const sortedByDownloads = [...items].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
    
    // Top performer based on downloads
    const mostPopular = sortedByDownloads[0];

    // Top 10 items
    const top10 = sortedByDownloads.slice(0, 10);

    return { totalDownloads, totalMovies, totalSeries, mostPopular, top10 };
  }, [items]);

  // Filtered Content List
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || item.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [items, searchQuery, filterType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black text-white flex overflow-hidden">
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="absolute inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-50 h-full w-64 bg-zinc-900 border-r border-zinc-800 flex flex-col transition-transform duration-300
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
           <h2 className={`text-xl font-black ${logoText} tracking-tighter`}>ADMIN<span className="text-white">PANEL</span></h2>
           <button 
             onClick={() => setIsSidebarOpen(false)} 
             className="md:hidden text-gray-400 hover:text-white"
           >
             <X className="w-6 h-6" />
           </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? `${activeTabBg} text-white` : 'text-gray-400 hover:bg-zinc-800 hover:text-white'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button 
            onClick={() => { setActiveTab('content'); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'content' ? `${activeTabBg} text-white` : 'text-gray-400 hover:bg-zinc-800 hover:text-white'}`}
          >
            <Film className="w-5 h-5" />
            All Content
          </button>
        </nav>

        <div className="p-4 border-t border-zinc-800">
           <button 
             onClick={onClose}
             className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-400 hover:bg-zinc-800 hover:text-white transition-colors"
           >
             <X className="w-5 h-5" />
             Exit Panel
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-black overflow-hidden w-full relative">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between px-4 md:px-8">
           <div className="flex items-center gap-4">
               <button 
                 onClick={() => setIsSidebarOpen(true)}
                 className="md:hidden text-gray-400 hover:text-white"
               >
                 <Menu className="w-6 h-6" />
               </button>
               <h1 className="text-xl font-bold text-white capitalize">{activeTab} Overview</h1>
           </div>
           
           {/* Add Button only visible in Content Tab */}
           {activeTab === 'content' && (
             <button 
               onClick={onUpload}
               className="flex items-center gap-2 bg-white text-black px-3 py-1.5 md:px-4 md:py-2 rounded-lg font-bold hover:bg-gray-200 transition-colors text-sm md:text-base"
             >
               <Plus className="w-4 h-4" />
               <span className="hidden md:inline">Add New Content</span>
               <span className="md:hidden">Add</span>
             </button>
           )}
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          
          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                 <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                       <span className="text-gray-400 text-sm font-medium">Total Views</span>
                       <Eye className="w-5 h-5 text-blue-500" />
                    </div>
                    {/* Displaying Downloads Count as "Total Views" as requested */}
                    <p className="text-3xl font-black text-white">{stats.totalDownloads.toLocaleString()}</p>
                 </div>
                 
                 <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                       <span className="text-gray-400 text-sm font-medium">Total Movies</span>
                       <Film className="w-5 h-5 text-purple-500" />
                    </div>
                    <p className="text-3xl font-black text-white">{stats.totalMovies}</p>
                 </div>

                 <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                       <span className="text-gray-400 text-sm font-medium">Total Series</span>
                       <Tv className="w-5 h-5 text-green-500" />
                    </div>
                    <p className="text-3xl font-black text-white">{stats.totalSeries}</p>
                 </div>

                 {stats.mostPopular && (
                   <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl relative overflow-hidden group">
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-gray-400 text-sm font-medium">Top Performer</span>
                          <TrendingUp className={`w-5 h-5 ${iconColor}`} />
                        </div>
                        <p className="text-lg font-bold text-white truncate">{stats.mostPopular.title}</p>
                        <p className="text-sm text-gray-500">{(stats.mostPopular.downloads || 0).toLocaleString()} downloads</p>
                      </div>
                      <img 
                        src={stats.mostPopular.thumbnailUrl} 
                        className="absolute inset-0 w-full h-full object-cover opacity-10 group-hover:opacity-20 transition-opacity" 
                        alt="bg"
                      />
                   </div>
                 )}
              </div>

              {/* Top 10 Most Downloaded */}
              <h3 className="text-xl font-bold text-white mt-8 flex items-center gap-2">
                 <TrendingUp className={`w-5 h-5 ${iconColor}`} />
                 Top 10 Most Downloaded
              </h3>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                 <div className="overflow-x-auto">
                   <table className="w-full text-left border-collapse min-w-[800px]">
                      <thead className="bg-zinc-950 text-gray-400 text-xs uppercase">
                         <tr>
                            <th className="p-4 w-16">Rank</th>
                            <th className="p-4 w-24">Image</th>
                            <th className="p-4">Title</th>
                            <th className="p-4">Release Date</th>
                            <th className="p-4 text-right">Downloads</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                         {stats.top10.map((item, index) => (
                            <tr key={item.id} className="hover:bg-zinc-800/50 transition-colors">
                               <td className="p-4">
                                 <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${index < 3 ? 'bg-white text-black' : 'bg-zinc-800 text-gray-400'}`}>
                                   {index + 1}
                                 </div>
                               </td>
                               <td className="p-4">
                                  <img src={item.thumbnailUrl} className="w-16 h-10 rounded object-cover" alt="" />
                               </td>
                               <td className="p-4">
                                  <span className="font-bold text-white">{item.title}</span>
                               </td>
                               <td className="p-4 text-gray-400">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    {item.releaseDate || item.year}
                                  </div>
                               </td>
                               <td className="p-4 text-right font-bold text-white">{(item.downloads || 0).toLocaleString()}</td>
                            </tr>
                         ))}
                         {stats.top10.length === 0 && (
                            <tr>
                               <td colSpan={5} className="p-8 text-center text-gray-500">
                                  No download data available.
                               </td>
                            </tr>
                         )}
                      </tbody>
                   </table>
                 </div>
              </div>
            </div>
          )}

          {/* CONTENT LIBRARY VIEW */}
          {activeTab === 'content' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              {/* Filters */}
              <div className="flex flex-col md:flex-row gap-4 justify-between bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                 <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input 
                      type="text" 
                      placeholder="Search by title..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-red-500"
                    />
                 </div>
                 <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-700 shrink-0 overflow-x-auto">
                    {['all', 'movie', 'series'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setFilterType(type as any)}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-all whitespace-nowrap ${filterType === type ? 'bg-zinc-800 text-white shadow' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        {type}
                      </button>
                    ))}
                 </div>
              </div>

              {/* Data Table */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead className="bg-zinc-950 text-gray-400 text-xs uppercase">
                       <tr>
                          <th className="p-4 w-12">#</th>
                          <th className="p-4 w-24">Image</th>
                          <th className="p-4">Title</th>
                          <th className="p-4">Release Date</th>
                          <th className="p-4">Type</th>
                          <th className="p-4">Downloads</th>
                          <th className="p-4 text-right">Actions</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                       {filteredItems.map((item, index) => (
                          <tr key={item.id} className="hover:bg-zinc-800/50 transition-colors group">
                             <td className="p-4 text-gray-500 font-mono text-xs">{index + 1}</td>
                             <td className="p-4">
                                <div className="w-20 h-12 bg-zinc-800 rounded overflow-hidden relative">
                                   <img src={item.thumbnailUrl} className="w-full h-full object-cover" alt="" />
                                   {item.isPremium && <div className="absolute top-0 left-0 w-3 h-3 bg-amber-500 rounded-br"></div>}
                                </div>
                             </td>
                             <td className="p-4">
                                <p className="font-bold text-white text-sm">{item.title}</p>
                                <p className="text-xs text-gray-500 line-clamp-1 max-w-[200px]">{item.description}</p>
                             </td>
                             <td className="p-4 text-sm text-gray-300">
                                {item.releaseDate || item.year}
                             </td>
                             <td className="p-4">
                                <span className="bg-zinc-800 px-2 py-0.5 rounded w-fit capitalize text-xs text-white border border-zinc-700">{item.type}</span>
                             </td>
                             <td className="p-4 font-mono text-sm text-gray-300">
                                {(item.downloads || 0).toLocaleString()}
                             </td>
                             <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                   <button 
                                     onClick={() => onEdit(item)}
                                     className="p-2 hover:bg-blue-500/10 text-gray-400 hover:text-blue-500 rounded-lg transition-colors"
                                     title="Edit"
                                   >
                                      <Edit className="w-4 h-4" />
                                   </button>
                                   <button 
                                     onClick={() => {
                                        if(window.confirm(`Are you sure you want to delete "${item.title}"?`)) {
                                           onDelete(item.id);
                                        }
                                     }}
                                     className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                                     title="Delete"
                                   >
                                      <Trash2 className="w-4 h-4" />
                                   </button>
                                </div>
                             </td>
                          </tr>
                       ))}
                       {filteredItems.length === 0 && (
                          <tr>
                             <td colSpan={7} className="p-8 text-center text-gray-500">
                                No content found matching your filters.
                             </td>
                          </tr>
                       )}
                    </tbody>
                 </table>
                 </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default AdminPanel;
