(() => {
  "use strict";

  const AUTH_KEY = "belliniAuthenticatedSessionV2";
  const RETURN_TO_KEY = "belliniAuthReturnTo";

  function requireAuthentication(guestDestination = "login.html") {
    if (sessionStorage.getItem(AUTH_KEY) === "true") {
      return true;
    }

    const destination = ["login.html", "daftar1.html"].includes(guestDestination)
      ? guestDestination
      : "login.html";
    sessionStorage.setItem(
      RETURN_TO_KEY,
      `${window.location.pathname}${window.location.search}${window.location.hash}`
    );
    window.location.href = destination;
    return false;
  }

  function completeAuthentication() {
    sessionStorage.setItem(AUTH_KEY, "true");
  }

  function logout() {
    sessionStorage.removeItem(AUTH_KEY);
  }

  function getReturnTo() {
    const returnTo = sessionStorage.getItem(RETURN_TO_KEY);
    sessionStorage.removeItem(RETURN_TO_KEY);

    if (returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") && !returnTo.includes("\\")) {
      return returnTo;
    }

    return "index.html";
  }

  window.BelliniAuth = {
    requireAuthentication,
    completeAuthentication,
    logout,
    getReturnTo,
  };
})();
