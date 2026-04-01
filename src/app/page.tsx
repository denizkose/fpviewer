"use client";

import { useState, useEffect, useMemo } from "react";
import ModuleCard from "./components/ModuleCard";
import { Module } from "./types";

export default function Home() {
  const [licenseKey, setLicenseKey] = useState("");
  const [version, setVersion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("title-asc");
  const [filterTag, setFilterTag] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy, filterTag, result]);

  useEffect(() => {
    const savedKey = localStorage.getItem("foundry_license_key");
    const savedVersion = localStorage.getItem("foundry_version");
    if (savedKey) {
      setLicenseKey(savedKey);
    }
    if (savedVersion) {
      setVersion(savedVersion);
    }
  }, []);

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLicenseKey(value);
    localStorage.setItem("foundry_license_key", value);
  };

  const handleVersionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setVersion(value);
    localStorage.setItem("foundry_version", value);
  };

  const fetchModules = async () => {
    if (!licenseKey) {
      setError("Please enter a license key.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    setSearchQuery("");
    setFilterTag("");
    setSortBy("title-asc");

    try {
      const res = await fetch("/api/foundry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ licenseKey, version }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || `Error: ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const tags = useMemo(() => {
    if (!result?.packages || !Array.isArray(result.packages)) return [];
    const allTags = result.packages.flatMap((pkg: Module) => pkg.tags?.map((t: any) => [t[0], t[1]]) || []);
    const uniqueTags = allTags.filter((tag: any, index: number) => allTags.findIndex((t: any) => t[0] === tag[0]) === index);
    return uniqueTags;
  }, [result]);

  const processedPackages = useMemo(() => {
    if (!result?.packages || !Array.isArray(result.packages)) return [];
    let p = [...result.packages];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      p = p.filter((pkg: any) =>
        (pkg.title && pkg.title.toLowerCase().includes(q)) ||
        (pkg.name && pkg.name.toLowerCase().includes(q)) ||
        (pkg.author && pkg.author.toLowerCase().includes(q))
      );
    }

    if (filterTag) {
      p = p.filter((pkg: any) => pkg.tags?.some((t: any) => t[0] === filterTag));
    }

    p.sort((a: any, b: any) => {
      if (sortBy === 'title-asc') return (a.title || '').localeCompare(b.title || '');
      if (sortBy === 'title-desc') return (b.title || '').localeCompare(a.title || '');
      if (sortBy === 'author-asc') return (a.author || '').localeCompare(b.author || '');
      return 0;
    });

    return p;
  }, [result, searchQuery, sortBy, filterTag]);

  const paginatedPackages = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return processedPackages.slice(start, start + itemsPerPage);
  }, [processedPackages, currentPage]);

  const totalPages = Math.ceil(processedPackages.length / itemsPerPage);

  return (
    <div className="min-h-screen bg-base-200">
      <div className="navbar bg-base-100 shadow-md px-4 sm:px-8 sticky top-0 z-50">
        <div className="flex-1 text-2xl font-bold hidden lg:block">
          <span className="relative">
            Foundry Packages Viewer
            <span className="badge badge-xs badge-accent absolute top-0 right-0 translate-x-full -translate-y-1/2">β</span>
          </span>
        </div>
        <div className="flex-1 font-bold text-lg lg:hidden">
          <span className="relative">
            FPV
            <span className="badge badge-sm badge-accent absolute top-0 right-0 translate-x-full -translate-y-1/2">β</span>
          </span>
        </div>
        <div className="flex flex-row gap-2">
          <div className="form-control hidden lg:block">
            <input
              type="text"
              placeholder="License Key..."
              className="input input-bordered w-full md:w-auto"
              value={licenseKey}
              onChange={handleKeyChange}
            />
          </div>
          <div className="form-control hidden lg:block">
            <input
              type="number"
              placeholder="Foundry version"
              className="input input-bordered w-full md:w-auto"
              value={version}
              onChange={handleVersionChange}
            />
          </div>
          <button
            className="btn btn-primary hidden lg:block"
            onClick={fetchModules}
            disabled={loading}
          >
            {loading ? <span className="loading loading-spinner"></span> : "Fetch"}
          </button>
          <button
            className="btn btn-primary"
            onClick={() => (document.getElementById('settings_modal') as HTMLDialogElement).showModal()}
            disabled={loading}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /><circle cx="12" cy="12" r="3" /></g></svg>
          </button>

          <dialog id="settings_modal" className="modal">
            <div className="modal-box">
              <h3 className="font-bold text-lg">Settings</h3>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">License Key</span>
                </label>
                <input
                  type="text"
                  placeholder="License Key..."
                  className="input input-bordered w-full md:w-auto"
                  value={licenseKey}
                  onChange={handleKeyChange}
                />
              </div>
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Foundry version</span>
                </label>
                <input
                  type="number"
                  placeholder="Foundry version"
                  className="input input-bordered w-full md:w-auto"
                  value={version}
                  onChange={handleVersionChange}
                />
              </div>
              <div className="modal-action">
                <form method="dialog">
                  <button className="btn btn-primary">Save</button>
                </form>
              </div>
            </div>
            <form method="dialog" className="modal-backdrop">
              <button>close</button>
            </form>
          </dialog>



          {
            licenseKey.length > 1 && (
              <button
                className="btn btn-primary lg:hidden"
                onClick={fetchModules}
                disabled={loading}
              >
                {loading ? <span className="loading loading-spinner"></span> : <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"><path d="M21 12a9 9 0 0 0-9-9a9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5m-5 4a9 9 0 0 0 9 9a9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" /></g></svg>}
              </button>
            )
          }
        </div>
      </div>

      <main className="p-4 sm:p-8 max-w-7xl mx-auto">
        {error && (
          <div className="alert alert-error shadow-lg mb-6">
            <span>{error}</span>
          </div>
        )}

        {!result && !error && !loading && (
          <div className="hero-content">
            <div className="flex flex-col gap-3">
              <h1 className="text-4xl font-bold">Welcome!</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex flex-col gap-2 rounded p-4 border border-neutral shadow-md">
                    <p>Enter your Foundry VTT License Key in the top right and click Fetch to view available packages.</p>
                    <p>This app was created, because Foundry VTT's website is not very user-friendly for browsing packages.</p>
                    <p>In Foundry app it's even worse (every time loading 5mb of data without pagination start lagging).</p>
                  </div>
                  <div className="flex flex-row flex-wrap gap-0.5 text-sm rounded p-4 border border-info shadow-md">
                    <p className="flex flex-row flex-wrap gap-0.5 items-center">Read for more information here: <a href="/Readme.md" className="link link-primary font-semibold flex flex-row flex-wrap gap-0.5 items-center no-underline"> <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5M10 9H8m8 4H8m8 4H8" /></g></svg>README.MD</a></p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex flex-row flex-wrap gap-0.5 text-sm rounded p-4 border border-warning shadow-md">
                    <p><strong>Disclaimer:</strong> This is a community project and is not affiliated with Foundry VTT. Use at your own risk.</p>
                  </div>
                  <div className="flex flex-row flex-wrap gap-0.5 text-sm rounded p-4 border border-error shadow-md">
                    <p><strong>Disclaimer 2:</strong> License key is not stored anywhere except your browser's local storage. It is only used to fetch packages from the Foundry VTT API.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center py-20">
            <span className="loading loading-infinity loading-lg text-primary"></span>
          </div>
        )}

        {result && result.packages && Array.isArray(result.packages) && (
          <>
            <div className="flex flex-col md:flex-row gap-4 mb-6 bg-base-100 p-4 rounded-box shadow-md items-end">
              <div className="form-control w-full md:w-1/3">
                <label className="label">
                  <span className="label-text">Search</span>
                </label>
                <input
                  type="text"
                  placeholder="Title, Name, Author..."
                  className="input input-bordered w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="form-control w-full md:w-1/3">
                <label className="label">
                  <span className="label-text">Filter by Tag</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  value={filterTag}
                  onChange={(e) => setFilterTag(e.target.value)}
                >
                  <option value="">All Tags</option>
                  {tags.map((tag: [string, string]) => (
                    <option key={tag[0]} value={tag[0]}>{tag[1]}</option>
                  ))}
                </select>
              </div>

              <div className="form-control w-full md:w-1/3">
                <label className="label">
                  <span className="label-text">Sort By</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="title-asc">Title (A-Z)</option>
                  <option value="title-desc">Title (Z-A)</option>
                  <option value="author-asc">Author (A-Z)</option>
                </select>
              </div>
            </div>

            <div className="mb-4 text-sm opacity-70">
              Showing {processedPackages.length} package(s) | ({currentPage === 1 ? 1 : (currentPage - 1) * itemsPerPage + 1} - {currentPage * itemsPerPage})
            </div>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">

              {paginatedPackages.map((pkg) => {
                return <ModuleCard key={pkg.id} pkg={pkg} />
              })}

              {processedPackages.length === 0 && (
                <div className="col-span-full text-center py-10 opacity-60">
                  No packages found matching your criteria.
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center mt-8 mb-4">
                <div className="join">
                  <button
                    className="join-item btn"
                    onClick={() => {
                      setCurrentPage(p => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={currentPage === 1}
                  >
                    «
                  </button>
                  <button className="join-item btn pointer-events-none">
                    Page {currentPage} of {totalPages}
                  </button>
                  <button
                    className="join-item btn"
                    onClick={() => {
                      setCurrentPage(p => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={currentPage === totalPages}
                  >
                    »
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {result && (!result.packages || !Array.isArray(result.packages)) && (
          <div className="card bg-base-100 shadow-xl mt-6">
            <div className="card-body">
              <h2 className="card-title text-warning">Unexpected Data Format</h2>
              <pre className="text-sm overflow-auto">{JSON.stringify(result, null, 2)}</pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
