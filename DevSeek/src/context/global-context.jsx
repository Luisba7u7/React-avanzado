import * as React from "react";

const GlobalContext = React.createContext();

function getInitialState() {
  const history = localStorage.getItem("history");
  return {
    messages: history ? JSON.parse(history) : [],
    currentChat: [],
  };
}

function globalReducer(state, action) {
  switch (action.type) {
    case "@save_history": {
      return {
        ...state,
        messages: action.payload,
        currentChat: [],
      };
    }
    case "@current_chat": {
      return { ...state, currentChat: action.payload };
    }
    default: {
      throw new Error(`Unhandled action type: ${action.type}`);
    }
  }
}

function GlobalProvider({ children }) {
  const [state, dispatch] = React.useReducer(
    globalReducer,
    undefined,
    getInitialState,
  );
  const value = { state, dispatch };

  return (
    <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>
  );
}

function useGlobal() {
  const context = React.useContext(GlobalContext);
  if (context === undefined) {
    throw new Error("useGlobal must be used within a GlobalProvider");
  }

  return context;
}

// eslint-disable-next-line
export { GlobalProvider, useGlobal };