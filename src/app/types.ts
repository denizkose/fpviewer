export interface System {
    id: number;
    type: string;
    name: string;
    title: string;
    status: string;
    url: string;
    is_exclusive: boolean;
    is_protected: boolean;
    author: string;
    author_username: string;
    tags: string[][];
    systems: string[];
    version: Version;
    compatible_generation: number;
    minimum: string;
    maximum: null | string;
    verified: string;
    author_href: string;
    last_updated: Date;
    href: string;
    approved: boolean;
    memberships: any[];
    description: string;
    requires: string[];
    content_provider_id?: string;
    content_provider_name?: string;
}

export interface Module extends System {
    marketplace_status?: string;
    marketplace_url?: string;
}

export interface Version {
    id: number;
    package: number;
    version: string;
    manifest: string;
    notes: string;
    required_core_version: string;
    compatible_core_version: string;
    maximum_core_version: string;
    created_time: Date | null;
}
