export type Category = {
  id: string;
  name: string;
  dailyGoalMinutes: number;
  [key: string]: unknown;
};

export type ActivityInput = {
  title: string;
  startAt: string;
  endAt: string;
  categoryId: string;
  placeId?: string;
  description?: string;
  confirmOverlap: boolean;
};

export interface FemtoApi {
  listMyCategories(): Promise<Category[]>;
  getDailyJournal(date: string, zone: string): Promise<unknown>;
  createActivity(input: ActivityInput): Promise<unknown>;
}

type CsrfToken = { headerName: string; token: string };

export class FemtoApiClient implements FemtoApi {
  private readonly baseUrl: URL;
  private cookie = "";
  private loginPromise: Promise<void> | undefined;

  constructor(
    baseUrl: string,
    private readonly email: string,
    private readonly password: string,
  ) {
    const url = new URL(baseUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
      throw new Error("FEMTO_API_BASE_URL must be an HTTP(S) URL without embedded credentials.");
    }
    url.pathname = `${url.pathname.replace(/\/$/, "")}/`;
    this.baseUrl = url;
  }

  async listMyCategories(): Promise<Category[]> {
    return this.request<Category[]>("GET", "api/categories/mine");
  }

  async getDailyJournal(date: string, zone: string): Promise<unknown> {
    const query = new URLSearchParams({ date, zone });
    return this.request("GET", `api/journal/day?${query}`);
  }

  async createActivity(input: ActivityInput): Promise<unknown> {
    return this.request("POST", "api/activities", input);
  }

  private async ensureLoggedIn(): Promise<void> {
    if (!this.loginPromise) {
      this.loginPromise = this.login().catch((error: unknown) => {
        this.loginPromise = undefined;
        throw error;
      });
    }
    await this.loginPromise;
  }

  private async login(): Promise<void> {
    const csrf = await this.fetchCsrf();
    const response = await fetch(new URL("api/auth/login", this.baseUrl), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        [csrf.headerName]: csrf.token,
        cookie: this.cookie,
      },
      body: JSON.stringify({ email: this.email, password: this.password }),
      signal: AbortSignal.timeout(10_000),
    });
    this.updateCookie(response);
    if (!response.ok) throw new Error(`FemtoManage login failed (HTTP ${response.status}).`);
  }

  private async fetchCsrf(): Promise<CsrfToken> {
    const response = await fetch(new URL("api/auth/csrf", this.baseUrl), {
      headers: this.cookie ? { cookie: this.cookie } : undefined,
      signal: AbortSignal.timeout(10_000),
    });
    this.updateCookie(response);
    if (!response.ok) throw new Error(`Could not obtain a CSRF token (HTTP ${response.status}).`);
    return (await response.json()) as CsrfToken;
  }

  private async request<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
    await this.ensureLoggedIn();
    const csrf = method === "POST" ? await this.fetchCsrf() : undefined;
    const headers: Record<string, string> = { cookie: this.cookie };
    if (body !== undefined) headers["content-type"] = "application/json";
    if (csrf) headers[csrf.headerName] = csrf.token;
    const response = await fetch(new URL(path, this.baseUrl), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    this.updateCookie(response);
    if (!response.ok) {
      const responseBody = await response.text();
      throw new Error(`FemtoManage API request failed (HTTP ${response.status}): ${responseBody.slice(0, 1000)}`);
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  private updateCookie(response: Response): void {
    const headers = response.headers as Headers & { getSetCookie?: () => string[] };
    const setCookies = headers.getSetCookie?.() ?? [response.headers.get("set-cookie") ?? ""];
    for (const setCookie of setCookies) {
      const sessionCookie = setCookie.match(/(?:^|,\s*)JSESSIONID=([^;\s,]+)/i)?.[1];
      if (sessionCookie) this.cookie = `JSESSIONID=${sessionCookie}`;
    }
  }
}
