import { guardAdminTable, initializeAdminLogin } from "./modules/adminAuth.js";
import { initializeAdminTable } from "./modules/adminTable.js";

const apiUrl = "/api";

if (window.location.pathname.endsWith("/table.html")) {
  guardAdminTable(apiUrl, () => initializeAdminTable(apiUrl));
} else {
  initializeAdminLogin(apiUrl);
}
