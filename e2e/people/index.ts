import { randomUUID } from "node:crypto";
import type { Browser, BrowserContext, BrowserContextOptions, Page } from "@playwright/test";
import { Accounts } from "../accounts";
import { Deployment } from "../deployment";
import { Neighbor } from "../neighbor";
import type { Person, Role } from "../types";

/** The people of one test, each in a browser context of their own. */
export class People {
	/** Sets this run's addresses and tool names apart from every other's. */
	readonly suffix = randomUUID().slice(0, 8);

	private readonly browser: Browser;
	private readonly accounts = new Accounts({ suffix: this.suffix });
	private readonly contexts: BrowserContext[] = [];
	private readonly stoodInFor: string[] = [];
	private readonly pages = new Map<Neighbor, Page>();
	private deploymentOnce: Deployment | undefined;

	constructor({ browser }: { browser: Browser }) {
		this.browser = browser;
	}

	/** The command line of the backend, which only CI may use. */
	get deployment() {
		this.deploymentOnce ??= new Deployment();

		return this.deploymentOnce;
	}

	/** A new user, signed in. */
	async join(role: Role, options?: BrowserContextOptions): Promise<Person> {
		const emailAddress = await this.accounts.make(role);
		const neighbor = await this.visitor(options);
		await neighbor.signIn(emailAddress);

		return { neighbor, emailAddress };
	}

	/** A page with no session. */
	async visitor(options?: BrowserContextOptions) {
		const context = await this.browser.newContext(options);
		this.contexts.push(context);
		const page = await context.newPage();
		const neighbor = new Neighbor(page);
		this.pages.set(neighbor, page);

		return neighbor;
	}

	page(neighbor: Neighbor) {
		const page = this.pages.get(neighbor);
		if (!page) throw new Error("That neighbor belongs to another test.");

		return page;
	}

	/** A new user who is an admin. */
	async joinAsAdmin(options?: BrowserContextOptions) {
		const admin = await this.join("admin", options);
		await this.deployment.run("users:promote", { email: admin.emailAddress });
		await this.page(admin.neighbor).reload();

		return admin;
	}

	/** A new user who sees a demo neighbor's tools and loans. */
	async standIn(neighborName: string, options?: BrowserContextOptions) {
		const person = await this.join("lender", options);
		await this.deployment.run("seed:standIn", { email: person.emailAddress, for: neighborName });
		this.stoodInFor.push(neighborName);
		await this.page(person.neighbor).reload();

		return person;
	}

	/** Gives back the demo neighbors, closes the pages and removes the Clerk users. */
	async leave() {
		for (const name of this.stoodInFor) await this.deployment.run("seed:standDown", { for: name });
		await Promise.all(this.contexts.map((context) => context.close()));
		await this.accounts.removeAll();
	}
}
