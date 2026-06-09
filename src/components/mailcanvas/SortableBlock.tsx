
import { EmailBlock } from '@/types/builder';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, ActionIcon, Group, Grid, Button, Center } from '@mantine/core';
import { IconGripVertical, IconLetterT, IconPhoto, IconTrash, IconRectangle } from '@tabler/icons-react';

interface SortableBlockProps {
  block: EmailBlock;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: (id: string) => void;
  onAddChild?: (rowId: string, colIdx: number, type: 'text' | 'image' | 'button') => void;
  onSelectSubBlock?: (colIdx: number, subIdx: number) => void;
}

export function SortableBlock({ block, isSelected, onSelect, onDelete, onAddChild, onSelectSubBlock }: SortableBlockProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });

  const dndStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    backgroundColor: block.style?.backgroundColor || '#ffffff',
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderContent = (item: any) => {
    if (item.type === 'text') {
      return (
        <div style={{ 
          fontSize: item.style?.fontSize, 
          color: item.style?.color, 
          textAlign: item.style?.textAlign || 'left',
          padding: '12px'
        }}>{item.content}</div>
      );
    }

    if (item.type === 'button') {
      return (
        <div style={{ textAlign: item.style?.textAlign || 'center', padding: '15px' }}>
          <span style={{
            backgroundColor: item.style?.backgroundColor || '#228be6',
            color: item.style?.color || '#ffffff',
            padding: '10px 20px',
            borderRadius: item.style?.borderRadius || '4px',
            fontSize: item.style?.fontSize || '14px',
            display: 'inline-block',
            fontWeight: 600
          }}>
            {item.content}
          </span>
        </div>
      );
    }

    return (
      <div style={{ textAlign: item.style?.textAlign || 'center', padding: '12px' }}>
        <img 
          src={item.content} 
          alt="" 
          style={{ 
            width: item.style?.width || '100%', 
            height: item.style?.height || 'auto',
            borderRadius: item.style?.borderRadius || '0px',
            display: 'inline-block' 
          }} 
        />
      </div>
    );
  };

  return (
    <Box ref={setNodeRef} style={dndStyle} onClick={(e) => { e.stopPropagation(); onSelect(); }}
      className={`relative border-2 transition-all ${isSelected ? 'border-blue-500 z-20 shadow-lg' : 'border-transparent hover:border-blue-100'}`}
    >
      {isSelected && (
        <Group gap={5} className="absolute -top-4 right-0 bg-blue-500 rounded px-1 z-30">
          <ActionIcon color="white" variant="transparent" size="sm" {...attributes} {...listeners}><IconGripVertical size={14}/></ActionIcon>
          <ActionIcon color="white" variant="transparent" size="sm" onClick={() => onDelete(block.id)}><IconTrash size={14}/></ActionIcon>
        </Group>
      )}

      {block.type === 'row' && block.columns ? (
        <Grid gutter={0}>
          {block.columns.map((col, idx) => (
            <Grid.Col key={idx} span={12 / block.columns!.length}>
              <Box className="group relative border border-dashed border-gray-100 hover:border-blue-200 transition-colors">
                <Box onClick={(e) => { e.stopPropagation(); onSelectSubBlock?.(idx, 0); }}>
                  {renderContent(col[0])}
                </Box>
                <Center className="absolute bottom-1 left-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 py-1">
                  <Group gap={4}>
                    <Button variant="subtle" color='blue' size="compact-xs" onClick={(e) => { e.stopPropagation(); onAddChild?.(block.id, idx, 'text'); }} leftSection={<IconLetterT size={12}/>}>Text</Button>
                    <Button variant="subtle" size="compact-xs" color="green" onClick={(e) => { e.stopPropagation(); onAddChild?.(block.id, idx, 'image'); }} leftSection={<IconPhoto size={12}/>}>Img</Button>
                    <Button variant="subtle" size="compact-xs" color="orange" onClick={(e) => { e.stopPropagation(); onAddChild?.(block.id, idx, 'button'); }} leftSection={<IconRectangle size={12}/>}>Btn</Button>
                  </Group>
                </Center>
              </Box>
            </Grid.Col>
          ))}
        </Grid>
      ) : (
        renderContent(block)
      )}
    </Box>
  );
}