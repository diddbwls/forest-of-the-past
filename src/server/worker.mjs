import { DurableObject } from 'cloudflare:workers';
import { route, counsel, failure } from './chat.mjs';

export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch {
      return failure('CONFIG');
    }
  }
};

// Only Worker code can reach this binding. Every user shares the same instance.
// Reserve and reconcile in this instance so no public endpoint can issue refunds.
export class CounselBudget extends DurableObject {
  async fetch(request) {
    try {
      const { client, persona, messages } = await request.json();
      return await counsel(this.ctx.storage, this.env.OPENAI_API_KEY, client, persona, messages);
    } catch {
      return failure('CONFIG');
    }
  }
}
