import { useState } from "react";
import { Module } from "../types";
import { FVTT_URL } from "../const";

interface ModuleCardProps {
    pkg: Module;
}

export default function ModuleCard({ pkg }: ModuleCardProps) {
    if (!pkg) return null;

    const versionText = pkg.version && typeof pkg.version === 'object' && 'version' in pkg.version
        ? pkg.version.version
        : typeof pkg.version === 'string' ? pkg.version : "N/A";

    const [toastMessage, setToastMessage] = useState<string | null>(null);

    function copyToClipboard(text: string) {
        navigator.clipboard.writeText(text);
        setToastMessage("Copied to clipboard");
        setTimeout(() => {
            setToastMessage(null);
        }, 2000);
    }

    return (
        <div className="card bg-base-100 shadow-xl border border-base-200 hover:shadow-2xl transition-all h-full max-w-full relative">
            <div className="card-body p-5 flex flex-col h-full gap-4">
                <div className="flex justify-between items-start gap-4">
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <h2 className="card-title text-xl font-bold" style={{ wordBreak: 'break-word' }} title={pkg.title || pkg.name}>
                            {pkg.title || pkg.name}
                        </h2>
                        <div className="text-sm opacity-70 font-mono mt-1 w-full truncate" title={pkg.name}>
                            {pkg.author_href ? (
                                <a href={`${FVTT_URL}${pkg.author_href}`} target="_blank" rel="noreferrer" className="link link-primary truncate" title={pkg.author_username || pkg.author || "Unknown"}>
                                    {pkg.author_username || pkg.author || "Unknown"}
                                </a>
                            ) : (
                                <span className="truncate" title={pkg.author_username || pkg.author || "Unknown"}>{pkg.author_username || pkg.author || "Unknown"}</span>
                            )}
                        </div>
                        <div className="text-sm opacity-70 font-mono mt-1 w-full truncate" title={pkg.content_provider_name}>
                            {pkg.content_provider_name} {pkg.is_exclusive && <div className="badge badge-secondary badge-outline badge-sm font-semibold">Exclusive</div>}
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 items-end shrink-0">
                        {pkg.type && <div className="badge badge-ghost badge-sm md:badge-md uppercase font-bold shadow-sm">{pkg.type}</div>}
                        {versionText !== "N/A" && <div className="badge badge-ghost badge-sm">{versionText}</div>}
                    </div>
                </div>



                {pkg.description ? (
                    <p className="py-4">{pkg.description}</p>
                ) : (
                    <p className="text-sm opacity-50 italic mb-2 shrink-0">
                        No description provided.
                    </p>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 text-xs p-4 bg-base-200 rounded-box border border-base-300 shrink-0">
                    <div className="flex flex-col overflow-hidden">
                        <span className="opacity-50 font-bold uppercase text-[10px] tracking-wider mb-1">Minimum</span>
                        <span className="truncate">{pkg.minimum || '?'}</span>
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="opacity-50 font-bold uppercase text-[10px] tracking-wider mb-1">Maximum</span>
                        <span className="truncate font-mono" title={`Generation: ${pkg.compatible_generation}`}>
                            {pkg.maximum || '?'}
                        </span>
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="opacity-50 font-bold uppercase text-[10px] tracking-wider mb-1">Verified</span>
                        {pkg.verified === pkg.maximum ? (
                            <span className="truncate text-success" title={pkg.verified}>{pkg.verified}</span>
                        ) :
                            pkg.verified.split(".")[0] === pkg.maximum?.split(".")[0] ? (
                                <span className="truncate text-warning" title={pkg.verified}>{pkg.verified}</span>
                            ) : (
                                <span className="truncate text-error" title={pkg.verified}>{pkg.verified}</span>
                            )}
                    </div>
                </div>

                <fieldset className="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                    <legend className="fieldset-legend">Manifest url</legend>
                    <div className="join">
                        <input type="text" className="input join-item" value={pkg.version.manifest} readOnly />
                        <div className={`tooltip ${toastMessage ? 'tooltip-open' : ''}`} data-tip={toastMessage}>
                            <button className="btn btn-accent join-item" onClick={() => copyToClipboard(pkg.version.manifest)}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></g></svg>
                            </button>
                        </div>
                    </div>
                </fieldset>

                <div className="flex flex-col gap-3 shrink-0 my-2">
                    {pkg.tags && pkg.tags.length > 0 && (
                        <div className="flex flex-row flex-wrap gap-1.5">
                            <span className="text-[10px] font-bold uppercase opacity-50 shrink-0 pt-0.5">Tags</span>
                            {pkg.tags.map((tag) => (
                                <span key={`tag-${tag[0]}`} className="badge badge-ghost badge-sm border border-base-300">{tag[1]}</span>
                            ))}
                        </div>
                    )}
                    {pkg.requires && pkg.requires.length > 0 && (
                        <div className="flex flex-row flex-wrap gap-1.5">
                            <span className="text-[10px] font-bold uppercase opacity-50 shrink-0 pt-0.5">Requires</span>
                            <div className="flex flex-wrap gap-1.5">
                                {pkg.requires.map((req, idx) => (
                                    <span key={`req-${idx}`} className="badge badge-error badge-outline badge-sm">{req}</span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-auto pt-4 border-t border-base-200 flex flex-wrap justify-between items-center gap-4">
                    <div className="text-xs opacity-40 font-mono" title={`Package ID: ${pkg.id} | Content Provider ID: ${pkg.content_provider_id}`}>
                        #{pkg.id}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {pkg.url && (
                            <a href={pkg.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost">
                                Website
                            </a>
                        )}
                        {pkg.href && (
                            <a href={`${FVTT_URL}${pkg.href}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost">
                                Package
                            </a>
                        )}
                        {pkg.marketplace_url && (
                            <a href={pkg.marketplace_url} target="_blank" rel="noreferrer" className="btn btn-sm btn-warning">
                                Marketplace
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
