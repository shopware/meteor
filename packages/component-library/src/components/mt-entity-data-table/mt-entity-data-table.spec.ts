import { render, screen, waitFor, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import MtEntityDataTable from "./mt-entity-data-table.vue";
import repositoryMock from "./_mocks/repositoryMock";
import productFixtures from "../mt-data-table/mt-data-table.fixtures.json";

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

async function renderProducts(props: Record<string, unknown> = {}) {
  render(MtEntityDataTable, {
    props: {
      entity: "product",
      repository: repositoryMock,
      columns: [
        { label: "Name", property: "name", renderer: "text", position: 100 },
        {
          label: "Manufacturer",
          property: "manufacturer.name",
          renderer: "text",
          position: 200,
          sortable: true,
        },
      ],
      availableFilters: [{ filterType: "multi-select", id: "manufacturer.id", label: "Producer" }],
      ...props,
    } as never,
  });

  await screen.findByText("Fantastic Cotton Sausages");
}

describe("mt-entity-data-table", () => {
  it("shows the items of the next page", async () => {
    // ARRANGE
    await renderProducts();

    // ACT
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));

    // ASSERT
    expect(await screen.findByText("Practical Wooden Keyboard")).toBeVisible();
    expect(screen.queryByText("Fantastic Cotton Sausages")).not.toBeInTheDocument();
  });

  it("shows as many items per page as the user chooses", async () => {
    // ARRANGE
    await renderProducts({ paginationOptions: [5, 25] });

    // ACT
    await userEvent.click(
      within(screen.getByLabelText("Items per page")).getByTestId("mt-select__select-indicator"),
    );
    await userEvent.click(await screen.findByTestId("mt-select-option--5"));

    // ASSERT
    await waitFor(() => {
      expect(screen.queryByText("Awesome Concrete Chair")).not.toBeInTheDocument();
    });
    expect(await screen.findByText("Practical Concrete Pizza")).toBeVisible();
  });

  it("sorts the items by a column", async () => {
    // ARRANGE
    await renderProducts();

    // ACT
    await userEvent.click(screen.getByTestId("column-settings-trigger__manufacturer.name"));
    await userEvent.click(await screen.findByText("Sort descending"));

    // ASSERT
    expect(await screen.findByText("Willms - Waelchi")).toBeVisible();
  });

  it("shows the items that match the search", async () => {
    // ARRANGE
    await renderProducts();

    // ACT
    await userEvent.type(screen.getByRole("searchbox"), "Handmade Granite Mouse");

    // ASSERT
    expect(await screen.findByText("Handmade Granite Mouse")).toBeVisible();
    expect(screen.queryByText("Fantastic Cotton Sausages")).not.toBeInTheDocument();
  });

  it("shows the items that match a filter", async () => {
    // ARRANGE
    await renderProducts();

    // ACT
    await userEvent.click(await screen.findByRole("button", { name: "Add filter" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Producer" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Gibson - Predovic" }));

    // ASSERT
    expect(await screen.findByText("Awesome Rubber Table")).toBeVisible();
    expect(screen.queryByText("Fantastic Cotton Sausages")).not.toBeInTheDocument();
  });

  it("passes on the selected items that the user wants to edit or delete", async () => {
    // ARRANGE
    const onBulkEdit = vi.fn();
    const onBulkDelete = vi.fn();
    await renderProducts({
      allowRowSelection: true,
      allowBulkEdit: true,
      allowBulkDelete: true,
      onBulkEdit,
      onBulkDelete,
    });

    // ACT
    await userEvent.click(screen.getAllByRole("checkbox")[1]);
    await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));

    // ASSERT
    expect(onBulkEdit).toHaveBeenCalledExactlyOnceWith([productFixtures[0].id]);
    expect(onBulkDelete).toHaveBeenCalledExactlyOnceWith([productFixtures[0].id]);
  });
});
