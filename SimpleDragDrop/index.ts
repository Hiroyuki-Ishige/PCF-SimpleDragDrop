import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { SimpleDragDrop as SimpleDragDropComponent, ISimpleDragDropProps } from "./components/SimpleDragDrop";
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
            // Try React approach first, with DOM fallback
            const props: ISimpleDragDropProps = {
                items: ['Task 1', 'Task 2', 'Task 3', 'Task 4'],
                onItemsChange: (items: string[]) => {
                    this.selectedItems = items.join(', ');
                    this.notifyOutputChanged();
                }
            };

            // Use React component approach
            const reactElement = React.createElement(SimpleDragDropComponent, props);

            // Add fallback DOM injection in case React mounting fails
            setTimeout(() => {
                console.log("Checking if React component rendered...");
                const containers = document.querySelectorAll('.drag-drop-container');
                if (containers.length === 0) {
                    console.log("React component not found, using DOM fallback...");
                    this.createFallbackComponent();
                }
            }, 200);

            return reactElement;
        } catch (error) {
            console.error("Error in updateView:", error);
            return React.createElement(
                'div',
                { style: { backgroundColor: 'red', color: 'white', width: '200px', height: '100px' } },
                'ERROR: ' + (error as Error).message
            );
        }
    }

    private createFallbackComponent(): void {
        // Fallback DOM implementation with CSS classes
        const containers = document.querySelectorAll('div');
        for (const container of Array.from(containers)) {
            if (container.className?.includes('control')) {
                container.innerHTML = '';

                // Create main container with CSS class
                const mainDiv = document.createElement('div');
                mainDiv.className = 'drag-drop-container';

                // Create left drop zone
                const leftContainer = this.createDropZoneWithCSS('Available Items', ['Task 1', 'Task 2', 'Task 3', 'Task 4']);

                // Create right drop zone
                const rightContainer = this.createDropZoneWithCSS('Selected Items', []);

                mainDiv.appendChild(leftContainer);
                mainDiv.appendChild(rightContainer);
                container.appendChild(mainDiv);

                console.log("Fallback drag and drop component created with CSS classes!");
                break;
            }
        }
    }

    private createDropZoneWithCSS(title: string, items: string[]): HTMLElement {
        const container = document.createElement('div');
        container.className = 'drop-zone';

        const titleEl = document.createElement('div');
        titleEl.className = 'drop-zone-title';
        titleEl.textContent = title;
        container.appendChild(titleEl);

        items.forEach((item) => {
            const itemEl = document.createElement('div');
            itemEl.className = 'draggable-item';
            itemEl.textContent = item;
            itemEl.draggable = true;

            // Add drag event listeners
            itemEl.addEventListener('dragstart', (e) => {
                e.dataTransfer?.setData('text/plain', item);
                e.dataTransfer!.effectAllowed = 'move';
                console.log('Drag started:', item);
            });

            itemEl.addEventListener('dragend', () => {
                console.log('Drag ended:', item);
            });

            container.appendChild(itemEl);
        });

        // Add drop zone event listeners
        container.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer!.dropEffect = 'move';
        });

        container.addEventListener('drop', (e) => {
            e.preventDefault();
            const draggedItem = e.dataTransfer?.getData('text/plain');
            if (draggedItem) {
                console.log('Item dropped:', draggedItem, 'to', title);
                // Simple move implementation
                this.moveItemInDOM(draggedItem, container);
            }
        });

        return container;
    }

    private moveItemInDOM(draggedItem: string, targetContainer: HTMLElement): void {
        // Find and remove the dragged item from its current container
        const allContainers = document.querySelectorAll('.drop-zone');
        let sourceElement: HTMLElement | null = null;

        allContainers.forEach(cont => {
            const items = cont.querySelectorAll('.draggable-item');
            items.forEach(item => {
                if (item.textContent === draggedItem && cont !== targetContainer) {
                    sourceElement = item as HTMLElement;
                    item.remove();
                }
            });
        });

        if (sourceElement) {
            // Create new element in target container
            const newItemEl = document.createElement('div');
            newItemEl.className = 'draggable-item';
            newItemEl.textContent = draggedItem;
            newItemEl.draggable = true;

            // Add event listeners
            newItemEl.addEventListener('dragstart', (e) => {
                e.dataTransfer?.setData('text/plain', draggedItem);
                e.dataTransfer!.effectAllowed = 'move';
                console.log('Drag started:', draggedItem);
            });

            newItemEl.addEventListener('dragend', () => {
                console.log('Drag ended:', draggedItem);
            });

            targetContainer.appendChild(newItemEl);
            console.log('Successfully moved:', draggedItem);
        }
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

//TODO: studay handleDrop at line 75 in SimpleDragDrop.tsx