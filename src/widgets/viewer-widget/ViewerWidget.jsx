import React, { useEffect, useState } from "react";
import { useSharedStore } from "@shared/useSharedStore";

export default function ViewerWidget() {
  // const count = useSharedStore((state) => state.context.count);

  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(10);
  }, []);

  return (
    <div className="border p-3">
      <h3>Viewer Widget</h3>
      <p>Shared count: {count}</p>
    </div>
  );
}
