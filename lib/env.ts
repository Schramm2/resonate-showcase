export function validateEnv() {
    return {
        valid: true,
        mode: 'deterministic-showcase',
        message: 'No environment variables are read by the public showcase.',
    } as const;
}

// Validate on module load (server-side only)
if (typeof window === 'undefined') {
    validateEnv();
}
