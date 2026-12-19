import "virtual:elizabeth-themes.css";
import "./page.css";
import "../parts/parts.css";
import { createApp } from "vue";
import { catalogue } from "./catalogue.ts";
import ReferencePage from "./ReferencePage.vue";

createApp(ReferencePage, { groups: catalogue }).mount("#app");
