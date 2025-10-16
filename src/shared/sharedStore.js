import { createStore } from "@xstate/store";

const store = createStore({
  context: {
    count: 0,
  },
  on: {
    increment: (ctx) => ({ ...ctx, count: ctx.count + 1 }),
    decrement: (ctx) => ({ ...ctx, count: ctx.count - 1 }),
  },
});

window.sharedStore = store;

console.log("%cShared XState Store ready ✅", "color: green;");

// Export for SSR usage
export { store };
