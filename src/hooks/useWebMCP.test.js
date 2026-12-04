import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "../App";

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  document.documentElement.style.removeProperty("--signal");
  window.history.replaceState(null, "", "/");
  delete document.modelContext;
  delete navigator.modelContext;
});

afterEach(() => {
  delete document.modelContext;
  delete navigator.modelContext;
});

test("registers all 5 WebMCP tools on document.modelContext immediately on page load and aborts on unmount", () => {
  const registerTool = jest.fn(() => Promise.resolve());
  document.modelContext = { registerTool };

  // Intentionally leave sessionStorage empty so BootSequence has not finished yet.
  const { unmount } = render(<App />);

  expect(registerTool).toHaveBeenCalledTimes(5);
  const names = registerTool.mock.calls.map(([tool]) => tool.name);
  expect(names).toEqual([
    "get_profile",
    "list_projects",
    "get_experience_and_education",
    "navigate_section",
    "open_project_dossier",
  ]);

  const signals = [];
  for (const [tool, options] of registerTool.mock.calls) {
    expect(typeof tool.description).toBe("string");
    expect(tool.inputSchema).toMatchObject({ type: "object" });
    expect(typeof tool.execute).toBe("function");
    expect(options.signal).toBeInstanceOf(AbortSignal);
    expect(options.signal.aborted).toBe(false);
    signals.push(options.signal);
  }

  unmount();
  signals.forEach((sig) => expect(sig.aborted).toBe(true));
});

test("falls back to navigator.modelContext when document.modelContext is unavailable", () => {
  const registerTool = jest.fn(() => Promise.resolve());
  navigator.modelContext = { registerTool };

  sessionStorage.setItem("hmd:booted", "1");
  render(<App />);

  expect(registerTool).toHaveBeenCalledTimes(5);
});

test("WebMCP tools execute queries, navigate sections, and open project dossiers (including filtered non-featured projects)", async () => {
  const registered = new Map();
  document.modelContext = {
    registerTool: jest.fn((tool) => {
      registered.set(tool.name, tool);
      return Promise.resolve();
    }),
  };

  sessionStorage.setItem("hmd:booted", "1");
  render(<App />);

  const profileRes = JSON.parse(await registered.get("get_profile").execute({}));
  expect(profileRes.profile.name).toBe("Hamish Marshall Dawson");
  expect(profileRes.profile.cvUrl).toBe("https://hamishmarshalldawson.com/cv.pdf");
  expect(profileRes.highlights.length).toBeGreaterThan(0);

  const roboticsFeatured = JSON.parse(
    await registered.get("list_projects").execute({ category: "robotics", featuredOnly: true })
  );
  expect(roboticsFeatured.projects.map((p) => p.id)).toEqual(["bus"]);

  const searchRes = JSON.parse(await registered.get("list_projects").execute({ query: "AISStream" }));
  expect(searchRes.projects.map((p) => p.id)).toEqual(["poseidon"]);

  const expRes = JSON.parse(
    await registered.get("get_experience_and_education").execute({ section: "experience" })
  );
  expect(expRes.experience).toHaveLength(2);
  expect(expRes.experience[0].org).toBe("STMicroelectronics");

  await act(async () => {
    const navRes = JSON.parse(
      await registered.get("navigate_section").execute({ section: "vault", category: "robotics" })
    );
    expect(navRes.navigatedTo).toBe("vault/robotics");
  });
  expect(window.location.hash).toBe("#vault/robotics");

  // Select the 'ml' tab so 'hri' (non-featured, categories: robotics/research/performance) is filtered out.
  fireEvent.click(screen.getByRole("tab", { name: /ml & web/i }));
  expect(screen.getByRole("tab", { name: /ml & web/i })).toHaveAttribute("aria-selected", "true");

  // open_project_dossier must still open 'hri' cleanly by resetting the filter.
  await act(async () => {
    const openRes = JSON.parse(
      await registered.get("open_project_dossier").execute({ projectId: "hri" })
    );
    expect(openRes.opened).toBe(true);
    expect(openRes.project.id).toBe("hri");
  });
  expect(screen.getByRole("tab", { name: /^all/i })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("dialog")).toHaveTextContent("Trust in Teleoperation Robotics Study");
});

test("Contact form exposes declarative WebMCP attributes without React prop warnings", () => {
  const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    sessionStorage.setItem("hmd:booted", "1");
    render(<App />);

    const form = screen.getByRole("heading", { level: 3, name: "Send Hamish a message" }).closest("form");
    expect(form).toHaveAttribute("toolname", "contact_hamish");
    expect(form).toHaveAttribute("tooldescription", expect.stringMatching(/Hamish Marshall Dawson/i));
    expect(form).not.toHaveAttribute("toolautosubmit");

    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute("toolparamdescription");
    expect(screen.getByRole("textbox", { name: /^email \(so i can reply\)$/i })).toHaveAttribute(
      "toolparamdescription"
    );
    expect(screen.getByRole("textbox", { name: /^message/i })).toHaveAttribute("toolparamdescription");
    screen.getAllByRole("radio").forEach((radio) => {
      expect(radio).toHaveAttribute("toolparamdescription");
    });

    const propWarnings = errorSpy.mock.calls.filter((args) =>
      String(args[0]).includes("does not recognize")
    );
    expect(propWarnings).toHaveLength(0);
  } finally {
    errorSpy.mockRestore();
  }
});
