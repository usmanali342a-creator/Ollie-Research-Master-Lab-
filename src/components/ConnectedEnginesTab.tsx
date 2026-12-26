import React, { useState } from "react";

interface Database {
  id: string;
  name: string;
  connected: boolean;
  color: string;
  textColor: string;
  icon: string;
}

export default function ConnectedEnginesTab() {
  const [databases, setDatabases] = useState<Database[]>([
    {
      id: "pub",
      name: "PubMed",
      connected: true,
      color: "bg-green-100 border-green-500",
      textColor: "text-green-800",
      icon: "urology",
    },
    {
      id: "gs",
      name: "Google Scholar",
      connected: true,
      color: "bg-blue-100 border-primary-blue",
      textColor: "text-primary-blue",
      icon: "school",
    },
    {
      id: "scop",
      name: "Scopus",
      connected: true,
      color: "bg-yellow-100 border-secondary-yellow",
      textColor: "text-secondary-yellow",
      icon: "analytics",
    },
    {
      id: "spr",
      name: "Springer Nature",
      connected: false,
      color: "bg-red-100 border-tertiary-red",
      textColor: "text-tertiary-red",
      icon: "nature",
    },
  ]);

  const toggleConnection = (id: string) => {
    setDatabases((prev) =>
      prev.map((db) => (db.id === id ? { ...db, connected: !db.connected } : db))
    );
  };

  const totalPapers = databases.reduce((acc, db) => acc + (db.connected ? 1125072 : 0), 0);

  return (
    <div className="space-y-10">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <span className="bg-secondary-container text-on-secondary-container px-3 py-1 border-2 border-charcoal neo-shadow-sm font-display text-xs font-bold rounded-lg inline-block mb-4">
            ENGINE HUB
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-black uppercase italic leading-none">
            Connected Databases
          </h2>
          <p className="font-body text-md text-gray-500 max-w-xl mt-4">
            Manage your research fuels. Switch indexing engines on or off to optimize your deep-search speed and save server bandwidth.
          </p>
        </div>
        <div className="hidden md:block">
          <div className="w-24 h-24 relative">
            <div className="absolute inset-0 bg-primary-container border-4 border-charcoal rounded-full neo-shadow-md animate-pulse"></div>
            <span className="material-symbols-outlined absolute inset-0 flex items-center justify-center text-white text-4xl">
              hub
            </span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {databases.map((db) => (
          <div
            key={db.id}
            className="group relative bg-white border-4 border-charcoal neo-shadow-lg p-6 flex flex-col h-full transform transition-transform hover:-translate-y-1"
          >
            <div className="absolute -top-4 -right-4 bg-white border-4 border-charcoal p-2 rounded-xl rotate-12 group-hover:rotate-0 transition-transform">
              <span className="material-symbols-outlined text-charcoal font-bold">
                {db.icon === "urology" ? "biotech" : db.icon === "school" ? "school" : db.icon === "analytics" ? "analytics" : "spa"}
              </span>
            </div>

            <div className="mb-8">
              <h3 className="font-display text-2xl font-black mb-2">{db.name}</h3>
              <div className="flex items-center gap-2 mb-4">
                <span
                  className={`w-3 h-3 rounded-full border-2 border-charcoal ${
                    db.connected ? "bg-green-400" : "bg-gray-300"
                  }`}
                />
                <span className={`font-display text-xs font-bold ${db.connected ? "text-green-600" : "text-gray-400"}`}>
                  Status: {db.connected ? "Connected" : "Offline"}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400">
                <span className="material-symbols-outlined text-xs">history</span>
                <span className="font-mono text-[10px] uppercase">
                  {db.connected ? "Synced: 2 mins ago" : "Dormant"}
                </span>
              </div>
            </div>

            <div className="mt-auto pt-6 border-t-2 border-charcoal flex justify-between items-center">
              <span className="font-display text-xs font-bold uppercase text-charcoal">
                Engine Active
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={db.connected}
                  onChange={() => toggleConnection(db.id)}
                  className="sr-only peer"
                />
                <div className="w-14 h-8 bg-slate-200 border-3 border-charcoal rounded-full peer peer-checked:bg-primary-blue transition-colors relative">
                  <div
                    className={`absolute top-0.5 w-5 h-5 bg-charcoal rounded-full transition-transform ${
                      db.connected ? "translate-x-6 left-1" : "translate-x-0 left-1"
                    }`}
                  />
                </div>
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Database Search Aggregator Banner */}
      <div className="mt-12 bg-white border-4 border-charcoal p-8 neo-shadow-lg text-center rounded-2xl">
        <h4 className="font-display text-xl font-bold uppercase tracking-wide text-charcoal mb-2">
          Global Knowledge Index
        </h4>
        <div className="text-4xl md:text-5xl font-display font-black text-primary-blue my-4">
          {totalPapers.toLocaleString()} PAPERS
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-gray-400">
          Ready to run cross-referenced queries instantly
        </p>
      </div>
    </div>
  );
}
