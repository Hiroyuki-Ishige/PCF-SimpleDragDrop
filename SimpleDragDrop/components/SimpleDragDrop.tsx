import * as React from 'react';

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

    const containerStyle: React.CSSProperties = {
        display: 'flex',
        gap: '20px',
        padding: '20px',
        fontFamily: 'Arial, sans-serif'
    };

    const dropZoneStyle: React.CSSProperties = {
        width: '200px',
        minHeight: '300px',
        border: '2px dashed #ccc',
        borderRadius: '8px',
        padding: '10px',
        backgroundColor: '#f9f9f9'
    };

    const itemStyle: React.CSSProperties = {
        padding: '8px 12px',
        margin: '4px 0',
        backgroundColor: '#e1f5fe',
        border: '1px solid #01579b',
        borderRadius: '4px',
        cursor: 'grab',
        userSelect: 'none',
        transition: 'all 0.2s ease'
    };

    const itemHoverStyle: React.CSSProperties = {
        ...itemStyle,
        backgroundColor: '#b3e5fc',
        transform: 'translateY(-1px)',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    };

    const titleStyle: React.CSSProperties = {
        textAlign: 'center',
        marginBottom: '10px',
        fontWeight: 'bold',
        color: '#333'
    };

    return (
        <div style={containerStyle}>
            <div
                style={dropZoneStyle}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'left')}
            >
                <div style={titleStyle}>Available Items</div>
                {leftItems.map((item, index) => (
                    <div
                        key={`left-${index}`}
                        draggable
                        style={itemStyle}
                        onDragStart={(e) => handleDragStart(e, item, 'left')}
                        onDragEnd={handleDragEnd}
                        onMouseEnter={(e) => {
                            const target = e.target as HTMLDivElement;
                            Object.assign(target.style, itemHoverStyle);
                        }}
                        onMouseLeave={(e) => {
                            const target = e.target as HTMLDivElement;
                            Object.assign(target.style, itemStyle);
                        }}
                    >
                        {item}
                    </div>
                ))}
            </div>

            <div
                style={dropZoneStyle}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'right')}
            >
                <div style={titleStyle}>Selected Items</div>
                {rightItems.map((item, index) => (
                    <div
                        key={`right-${index}`}
                        draggable
                        style={itemStyle}
                        onDragStart={(e) => handleDragStart(e, item, 'right')}
                        onDragEnd={handleDragEnd}
                        onMouseEnter={(e) => {
                            const target = e.target as HTMLDivElement;
                            Object.assign(target.style, itemHoverStyle);
                        }}
                        onMouseLeave={(e) => {
                            const target = e.target as HTMLDivElement;
                            Object.assign(target.style, itemStyle);
                        }}
                    >
                        {item}
                    </div>
                ))}
            </div>
        </div>
    );
};
