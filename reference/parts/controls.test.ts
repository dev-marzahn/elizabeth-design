import { mount } from "@vue/test-utils";
import { expect, test } from "vite-plus/test";
import Segmented from "./Segmented.vue";
import TextInput from "./TextInput.vue";

test("a text input hands its attributes to the field and its class to the box", () => {
  const input = mount(TextInput, { props: { kind: "search" }, attrs: { "aria-label": "Name", autofocus: "", class: "wide" } });
  const field = input.get("input");

  expect(input.classes()).toContain("wide");
  expect(field.classes()).not.toContain("wide");
  expect(field.attributes("aria-label")).toBe("Name");
  expect(field.attributes()).toHaveProperty("autofocus");
  expect(field.attributes("type")).toBe("search");
});

test("a segmented control shows each option's label and reports the option's value", async () => {
  const segmented = mount(Segmented, {
    props: { caption: "Scope", options: ["all", "pinned"], labels: { all: "All", pinned: "Pinned" }, modelValue: "all" },
  });
  const radios = segmented.findAll("[role='radio']");

  expect(radios.map((radio) => radio.text())).toEqual(["All", "Pinned"]);
  await radios[1]?.trigger("click");
  expect(segmented.emitted("update:modelValue")).toEqual([["pinned"]]);
});
