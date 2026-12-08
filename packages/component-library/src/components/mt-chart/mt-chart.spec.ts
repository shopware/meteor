import { h } from "vue";
import { render } from "@testing-library/vue";
import flushPromises from "flush-promises";
import { Bar, BarChart } from "vccs";
import MtChart from "./mt-chart.vue";

const data = [
  { month: "Jan", revenue: 4200 },
  { month: "Feb", revenue: 3800 },
];

function barChart() {
  return h(BarChart, { data, width: 400, height: 200, isAnimationActive: false }, () =>
    h(Bar, { dataKey: "revenue" }),
  );
}

describe("mt-chart", () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the chart of its default slot", async () => {
    // ACT
    const { container } = render(MtChart, { slots: { default: barChart } });
    await flushPromises();

    // ASSERT
    expect(container.querySelector('.mt-chart [data-slot="chart"]')).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
  });

  it("warns when its content is not a vue-charts chart", async () => {
    // ACT
    render(MtChart, { slots: { default: () => h("canvas") } });
    await flushPromises();

    // ASSERT
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("vccs motion-v"));
  });

  it("stays silent while it is empty, for example until the data has loaded", async () => {
    // ACT
    render(MtChart);
    await flushPromises();

    // ASSERT
    expect(warn).not.toHaveBeenCalled();
  });
});
