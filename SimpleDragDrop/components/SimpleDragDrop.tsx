import * as React from 'react';
import '../css/SimpleDragDrop.css';

export interface ISimpleDragDropProps {
    items?: string[];
    onItemsChange?: (items: string[]) => void;
}

export const SimpleDragDrop: React.FC<ISimpleDragDropProps> = (props) => {
    const [leftItems, setLeftItems] = React.useState<string[]>(props.items ?? ['Item 1', 'Item 2', 'Item 3']);
    const [rightItems, setRightItems] = React.useState<string[]>([]);
    const [draggedItem, setDraggedItem] = React.useState<string | null>(null);
    const [draggedFromSide, setDraggedFromSide] = React.useState<'left' | 'right' | null>(null);

    const handleDragStart = (event: React.DragEvent<HTMLDivElement>, item: string, side: 'left' | 'right') => {
        setDraggedItem(item);
        setDraggedFromSide(side);
        event.dataTransfer.effectAllowed = 'move';

        console.log("event at drag:", event);
        console.log("item at drag:", item);
        console.log("side at drag:", side);
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>, targetSide: 'left' | 'right') => {
        event.preventDefault();

        if (!draggedItem || !draggedFromSide || draggedFromSide === targetSide) {
            return;
        }

        let newLeftItems = [...leftItems];
        let newRightItems = [...rightItems];

        // Remove item from source
        if (draggedFromSide === 'left') {
            newLeftItems = leftItems.filter(item => item !== draggedItem);
        } else {
            newRightItems = rightItems.filter(item => item !== draggedItem);
        }

        // Add item to target
        if (targetSide === 'left') {
            newLeftItems.push(draggedItem);
        } else {
            newRightItems.push(draggedItem);
        }

        setLeftItems(newLeftItems);
        setRightItems(newRightItems);
        setDraggedItem(null);
        setDraggedFromSide(null);

        // Notify parent component if callback provided
        if (props.onItemsChange) {
            props.onItemsChange([...newLeftItems, ...newRightItems]);
        }
    };

    const handleDragEnd = () => {
        setDraggedItem(null);
        setDraggedFromSide(null);
    };

    return (
        <div className="drag-drop-container">
            <div
                className="drop-zone"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'left')}
            >
                <div className="drop-zone-title">Available Items</div>
                {leftItems.map((item, index) => (
                    <div
                        key={`left-${index}`}
                        draggable
                        className="draggable-item"
                        onDragStart={(e) => handleDragStart(e, item, 'left')}
                        onDragEnd={handleDragEnd}
                    >
                        {item}
                    </div>
                ))}
            </div>

            <div
                className="drop-zone"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'right')}
            >
                <div className="drop-zone-title">Selected Items</div>
                {rightItems.map((item, index) => (
                    <div
                        key={`right-${index}`}
                        draggable
                        className="draggable-item"
                        onDragStart={(e) => handleDragStart(e, item, 'right')}
                        onDragEnd={handleDragEnd}
                    >
                        {item}
                    </div>
                ))}
            </div>
        </div>
    );
};
