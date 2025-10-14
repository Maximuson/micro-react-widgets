import React from "react";
import { useSharedStore } from "@shared/useSharedStore";

export default function CounterWidget() {
  // Get the shared count from global store
  const count = useSharedStore((state) => state.context.count);

  const increment = () => window.sharedStore.send({ type: "increment" });
  const decrement = () => window.sharedStore.send({ type: "decrement" });

  return (
    <div className="border p-3">
      <h3>Counter Widget</h3>
      <p>Count: {count}</p>
      <div className="flex gap-2">
        <button
          className="px-3 py-1 bg-green-500 text-white rounded"
          onClick={increment}
        >
          +
        </button>
        <button
          className="px-3 py-1 bg-red-500 text-white rounded"
          onClick={decrement}
        >
          -
        </button>
      </div>
    </div>
  );
}
