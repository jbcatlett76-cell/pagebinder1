export interface Env {
    ASSETS: {
        fetch(request: Request): Promise<Response>;
    };
    DEMO_MODE?: string;
    APP_URL?: string;
    SUPABASE_URL?: string;
    SUPABASE_ANON_KEY?: string;
    SUPABASE_SERVICE_ROLE_KEY?: string;
    STRIPE_SECRET_KEY?: string;
    STRIPE_WEBHOOK_SECRET?: string;
    STRIPE_PRICE_MONTHLY?: string;
    STRIPE_PRICE_ANNUAL?: string;
}
declare const _default: {
    fetch(req: Request, env: Env): Promise<Response>;
};
export default _default;
