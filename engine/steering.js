import { resolveValue, valuesMatch } from "./values.js";

function locatorFrom(page, identifiers) {
  const identifier = identifiers[0];
  if (!identifier) {
    throw new Error("ModuleAttribute sem identificador estável.");
  }
  if (identifier.type === "data-testid") return page.getByTestId(identifier.value);
  if (identifier.type === "id") return page.locator(`#${identifier.value}`);
  if (identifier.type === "css") return page.locator(identifier.value);
  throw new Error(`Identificador não suportado: ${identifier.type}`);
}

async function readControl(locator, attribute) {
  if (attribute.property === "Exists") {
    return (await locator.count()) > 0 && (await locator.first().isVisible()) ? "True" : "False";
  }
  if (attribute.businessType === "TextBox") {
    return locator.inputValue();
  }
  return (await locator.innerText()).trim();
}

export async function steerStepValue(page, module, stepValue, context) {
  const attribute = module.attributes.find((item) => item.name === stepValue.attribute);
  if (!attribute) {
    throw new Error(`Atributo "${stepValue.attribute}" não existe no Module "${module.name}".`);
  }

  const locator = locatorFrom(page, attribute.identifiers);
  const actionMode = stepValue.actionMode || attribute.defaultActionMode || "Input";
  const value = resolveValue(stepValue.value ?? attribute.defaultValue ?? "", context);
  const timeout = context.config.TimeoutMs || 8000;

  await locator.first().waitFor({ state: "visible", timeout });

  if (actionMode === "Input") {
    if (attribute.businessType === "Button" || attribute.businessType === "Link") {
      await locator.click();
      return { actionMode, value: "X", actual: "clicked" };
    }
    if (attribute.businessType === "ComboBox") {
      await locator.selectOption(value);
      return { actionMode, value, actual: value };
    }
    await locator.fill(value);
    return { actionMode, value, actual: value };
  }

  if (actionMode === "WaitOn") {
    const started = Date.now();
    while (Date.now() - started < timeout) {
      const actual = await readControl(locator, attribute);
      if (valuesMatch(actual, value)) {
        return { actionMode, value, actual };
      }
      await page.waitForTimeout(150);
    }
    const actual = await readControl(locator, attribute);
    throw new Error(`WaitOn falhou em ${module.name}.${attribute.name}: esperado "${value}", obtido "${actual}".`);
  }

  const actual = await readControl(locator, attribute);

  if (actionMode === "Verify") {
    if (!valuesMatch(actual, value)) {
      throw new Error(`Verify falhou em ${module.name}.${attribute.name}: esperado "${value}", obtido "${actual}".`);
    }
    return { actionMode, value, actual };
  }

  if (actionMode === "Buffer") {
    context.buffers[value] = actual;
    return { actionMode, value, actual };
  }

  throw new Error(`ActionMode não suportado: ${actionMode}`);
}

export async function runStandardModule(page, module, step, context) {
  if (module.special === "OpenUrl") {
    const url = resolveValue(step.values[0]?.value || "{CP[BaseUrl]}", context);
    await page.goto(url, { waitUntil: "domcontentloaded" });
    return { actionMode: "Input", value: url, actual: page.url() };
  }
  if (module.special === "CloseBrowser") {
    return { actionMode: "Input", value: "X", actual: "browser remains open for the ExecutionList" };
  }
  throw new Error(`Standard Module desconhecido: ${module.name}`);
}
