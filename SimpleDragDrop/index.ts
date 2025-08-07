import { IInputs, IOutputs } from "./generated/ManifestTypes";
import * as React from "react";

export class SimpleDragDrop implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private selectedItems = "";

    /**
     * Empty constructor.
     */
    constructor() {
        // Empty
    }

    /**
     * Used to initialize the control instance. Controls can kick off remote server calls and other initialization actions here.
     * Data-set values are not initialized here, use updateView.
     * @param context The entire property bag available to control via Context Object; It contains values as set up by the customizer mapped to property names defined in the manifest, as well as utility functions.
     * @param notifyOutputChanged A callback method to alert the framework that the control has new outputs ready to be retrieved asynchronously.
     * @param state A piece of data that persists in one session for a single user. Can be set at any point in a controls life cycle by calling 'setControlState' in the Mode interface.
     */
    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary
    ): void {
        this.notifyOutputChanged = notifyOutputChanged;
    }

    /**
     * Called when any value in the property bag has changed. This includes field values, data-sets, global values such as container height and width, offline status, control metadata values such as label, visible, etc.
     * @param context The entire property bag available to control via Context Object; It contains values as set up by the customizer mapped to names defined in the manifest, as well as utility functions
     * @returns ReactElement root react element for the control
     */
    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        console.log("UpdateView called");
        console.log("Container dimensions:", context.mode.allocatedWidth, "x", context.mode.allocatedHeight);

        try {
            // Use direct DOM manipulation since React mounting isn't working
            setTimeout(() => {
                console.log("Setting up drag and drop component via DOM...");

                // Find the control container
                const containers = document.querySelectorAll('div');
                for (const container of Array.from(containers)) {
                    if (container.className?.includes('control')) {
                        // Clear any existing content
                        container.innerHTML = '';

                        // Create the drag and drop interface
                        const mainDiv = document.createElement('div');
                        mainDiv.style.cssText = `
                            display: flex;
                            gap: 20px;
                            padding: 20px;
                            font-family: Arial, sans-serif;
                            width: 100%;
                            height: 100%;
                            box-sizing: border-box;
                        `;

                        // Left container (Available Items)
                        const leftContainer = this.createDropZone('Available Items', ['Task 1', 'Task 2', 'Task 3', 'Task 4']);

                        // Right container (Selected Items)
                        const rightContainer = this.createDropZone('Selected Items', []);

                        mainDiv.appendChild(leftContainer);
                        mainDiv.appendChild(rightContainer);
                        container.appendChild(mainDiv);

                        console.log("Drag and drop component created!");
                        break;
                    }
                }
            }, 100);

            // Still return a React element (even though it won't render)
            return React.createElement(
                'div',
                { style: { display: 'none' } },
                'Placeholder'
            );
        } catch (error) {
            console.error("Error in updateView:", error);
            return React.createElement(
                'div',
                { style: { backgroundColor: 'red', color: 'white', width: '200px', height: '100px' } },
                'ERROR: ' + (error as Error).message
            );
        }
    }

    private createDropZone(title: string, items: string[]): HTMLElement {
        const container = document.createElement('div');
        container.style.cssText = `
            width: 200px;
            min-height: 300px;
            border: 2px dashed #ccc;
            border-radius: 8px;
            padding: 10px;
            background-color: #f9f9f9;
        `;

        const titleEl = document.createElement('div');
        titleEl.textContent = title;
        titleEl.style.cssText = `
            text-align: center;
            margin-bottom: 10px;
            font-weight: bold;
            color: #333;
        `;
        container.appendChild(titleEl);

        items.forEach((item, index) => {
            const itemEl = document.createElement('div');
            itemEl.textContent = item;
            itemEl.draggable = true;
            itemEl.style.cssText = `
                padding: 8px 12px;
                margin: 4px 0;
                background-color: #e1f5fe;
                border: 1px solid #01579b;
                border-radius: 4px;
                cursor: grab;
                user-select: none;
                transition: all 0.2s ease;
            `;

            // Add drag and drop event listeners
            itemEl.addEventListener('dragstart', (e) => {
                e.dataTransfer?.setData('text/plain', item);
                e.dataTransfer!.effectAllowed = 'move';
                console.log('Drag started:', item);
            });

            itemEl.addEventListener('dragend', (e) => {
                console.log('Drag ended:', item);
            });

            container.appendChild(itemEl);
        });

        // Add drop zone event listeners
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer!.dropEffect = 'move';
            container.style.backgroundColor = '#e8f5e8'; // Visual feedback
        });

        container.addEventListener('dragleave', (e) => {
            container.style.backgroundColor = '#f9f9f9'; // Reset background
        });

        container.addEventListener('drop', (e) => {
            e.preventDefault();
            container.style.backgroundColor = '#f9f9f9'; // Reset background

            const draggedItem = e.dataTransfer?.getData('text/plain');
            if (draggedItem) {
                console.log('Item dropped:', draggedItem, 'to', title);

                // Find the dragged element and remove it from its current container
                const allContainers = document.querySelectorAll('div[style*="border: 2px dashed"]');
                let sourceContainer: HTMLElement | null = null;
                let draggedElement: HTMLElement | null = null;

                allContainers.forEach(cont => {
                    const items = cont.querySelectorAll('div[draggable="true"]');
                    items.forEach(item => {
                        if (item.textContent === draggedItem) {
                            draggedElement = item as HTMLElement;
                            sourceContainer = cont as HTMLElement;
                        }
                    });
                });

                // Only move if dropping in a different container
                if (draggedElement && sourceContainer && sourceContainer !== container) {
                    // Remove from source
                    (draggedElement as HTMLElement).remove();

                    // Create new element in target container
                    const newItemEl = document.createElement('div');
                    newItemEl.textContent = draggedItem;
                    newItemEl.draggable = true;
                    newItemEl.style.cssText = `
                        padding: 8px 12px;
                        margin: 4px 0;
                        background-color: #e1f5fe;
                        border: 1px solid #01579b;
                        border-radius: 4px;
                        cursor: grab;
                        user-select: none;
                        transition: all 0.2s ease;
                    `;

                    // Add drag event listeners to the new element
                    newItemEl.addEventListener('dragstart', (e) => {
                        e.dataTransfer?.setData('text/plain', draggedItem);
                        e.dataTransfer!.effectAllowed = 'move';
                        console.log('Drag started:', draggedItem);
                    });

                    newItemEl.addEventListener('dragend', (e) => {
                        console.log('Drag ended:', draggedItem);
                    });

                    // Add to target container
                    container.appendChild(newItemEl);

                    console.log('Successfully moved:', draggedItem, 'to', title);
                }
            }
        });

        return container;
    }

    /**
     * It is called by the framework prior to a control receiving new data.
     * @returns an object based on nomenclature defined in manifest, expecting object[s] for property marked as "bound" or "output"
     */
    public getOutputs(): IOutputs {
        return {};
    }

    /**
     * Called when the control is to be removed from the DOM tree. Controls should use this call for cleanup.
     * i.e. cancelling any pending remote calls, removing listeners, etc.
     */
    public destroy(): void {
        // Add code to cleanup control if necessary
    }
}
