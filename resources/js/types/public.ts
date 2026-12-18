export type PublicService = {
    id: number;
    name: string;
    slug: string;
    summary: string | null;
    body?: string | null;
    icon?: string | null;
};

export type PublicProject = {
    id: number;
    name: string;
    slug: string;
    summary: string | null;
    cover_image_path: string | null;
    technologies: string[] | null;
};

export type PublicTeamMember = {
    id: number;
    name: string;
    designation: string;
    bio: string | null;
    photo_path: string | null;
    skills: string[] | null;
    social_links: Record<string, string> | null;
};

export type PublicTestimonial = {
    id: number;
    author_name: string;
    author_title: string | null;
    company_name: string | null;
    quote: string;
    photo_path: string | null;
    rating: number | null;
};
