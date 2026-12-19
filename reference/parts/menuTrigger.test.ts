import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, expect, test } from "vite-plus/test";
import { defineComponent, h, ref } from "vue";
import { useMenuTrigger } from "./menuTrigger.ts";

enableAutoUnmount(afterEach);

function mountTrigger(pickable: boolean) {
  const canPick = ref(pickable);
  const Trigger = defineComponent(() => {
    const { open, holder, triggerAttributes, toggle, openByKey, closeWhenFocusLeaves } = useMenuTrigger(() => canPick.value);
    return () =>
      h("div", { ref: holder, onFocusout: closeWhenFocusLeaves }, [
        h("button", { class: "trigger", ...triggerAttributes.value, onClick: toggle, onKeydown: openByKey }),
        open.value ? h("button", { class: "option" }) : null,
      ]);
  });
  return { trigger: mount(Trigger, { attachTo: document.body }), canPick };
}

test("closing the menu by its trigger hands focus back to the trigger", async () => {
  const { trigger } = mountTrigger(true);
  const button = trigger.get(".trigger");

  await button.trigger("click");
  (trigger.get(".option").element as HTMLElement).focus();
  await button.trigger("click");

  expect(button.attributes("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(button.element);
});

test("the arrow keys and a click open the menu only while there is something to pick", async () => {
  const { trigger, canPick } = mountTrigger(false);
  const button = trigger.get(".trigger");

  await button.trigger("keydown", { key: "ArrowDown" });
  await button.trigger("click");
  expect(button.attributes("aria-expanded")).toBe("false");

  canPick.value = true;
  await button.trigger("keydown", { key: "ArrowUp" });
  expect(button.attributes("aria-expanded")).toBe("true");
});

test("keys other than the arrows leave the menu closed", async () => {
  const { trigger } = mountTrigger(true);
  const button = trigger.get(".trigger");

  await button.trigger("keydown", { key: "Enter" });

  expect(button.attributes("aria-expanded")).toBe("false");
});
