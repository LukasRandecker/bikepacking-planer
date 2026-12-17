import { useState, useCallback } from "react";

import { SetupItemsContext } from "./SetupItemsContext.jsx";

/** Das Context-Objekt liegt in `SetupItemsContext.jsx`, diese Datei exportiert nur den Provider. */
export const SetupItemsProvider = ({ children }) => {
  const [itemsByCategory, setItemsByCategory] = useState({});
  const [activeSetupId, setActiveSetupId] = useState("");
  const [totalWeight, setTotalWeight] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  const recalculateTotals = useCallback((itemsByCategory) => {
  let weight = 0;
  let price = 0;

  Object.values(itemsByCategory).forEach((items) => {
    items.forEach((item) => {
      weight += Number(item?.Weight || 0);
      price += Number(item?.Price || 0);
    });
  });

  setTotalWeight(weight);
  setTotalPrice(price);
}, []);


const updateItem = useCallback((category, itemId, updates) => {
  setItemsByCategory((prev) => {
    const updated = {
      ...prev,
      [category]: prev[category].map((item) =>
        item._id === itemId ? { ...item, ...updates } : item
      ),
    };

    recalculateTotals(updated);
    return updated;
  });
}, [recalculateTotals]);



const addItem = useCallback((category, newItem) => {
  setItemsByCategory((prev) => {
    const updated = {
      ...prev,
      [category]: prev[category] ? [...prev[category], newItem] : [newItem],
    };

    recalculateTotals(updated);
    return updated;
  });

  try {
    const stored = sessionStorage.getItem("addedItems");
    const addedItems = stored ? JSON.parse(stored) : [];

    if (newItem?._id) {
      addedItems.push(newItem._id);
      sessionStorage.setItem("addedItems", JSON.stringify(addedItems));
    }
  } catch (err) {
    console.error("SessionStorage addItem error:", err);
  }
}, [recalculateTotals]);


const removeItem = useCallback((category, itemId) => {
  setItemsByCategory((prev) => {
    const updated = {
      ...prev,
      [category]: prev[category].filter((item) => item._id !== itemId),
    };

    recalculateTotals(updated);
    return updated;
  });
}, [recalculateTotals]);


  /** Leert nur die Anzeige und vergisst die aktive Setup-Id, damit das nächste Speichern nach einem Namen fragt statt das alte Setup zu überschreiben. */
  const clearSetup = useCallback(() => {
    setItemsByCategory({});
    setActiveSetupId("");
    setTotalWeight(0);
    setTotalPrice(0);
    try {
      sessionStorage.removeItem("addedItems");
    } catch {
      // Ohne SessionStorage ist die Liste trotzdem leer.
    }
  }, []);

  const setSetupItems = useCallback((groupedItems, setupId = "") => {
    setItemsByCategory(groupedItems);
    setActiveSetupId(setupId);
    recalculateTotals(groupedItems);
  }, [recalculateTotals]);



  return (
    <SetupItemsContext.Provider
      value={{
        itemsByCategory,
        activeSetupId,
        setActiveSetupId,

        totalPrice, 
        totalWeight,

        updateItem,
        removeItem,
        setSetupItems,
        addItem,
        clearSetup,
      }}
    >
      {children}
    </SetupItemsContext.Provider>
  );
};
