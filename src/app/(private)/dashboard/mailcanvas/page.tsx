
"use client";
import React, { useState, useEffect } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { 
  Paper, Stack, Grid, Container, Text, TextInput, 
  ColorInput, Button, Divider, Group, Box, 
  CopyButton, SegmentedControl, Center 
} from '@mantine/core';
import { 
  IconLetterT, IconPhoto, IconTrash, 
  IconAlignLeft, IconAlignCenter, IconAlignRight, 
  IconColumns, IconLayoutColumns, IconExternalLink, IconRectangle
} from '@tabler/icons-react';

import { EmailBlock } from '@/types/builder';
import { SortableBlock } from '@/components/mailcanvas/SortableBlock';
import { ImageUploader } from '@/components/mailcanvas/ImageUploaderProps';

export default function MailCanvasPage() {
  const [mounted, setMounted] = useState(false);
  const [globalBg, setGlobalBg] = useState('#f4f4f4'); 
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [selectedSubBlockPath, setSelectedSubBlockPath] = useState<{rowId: string, colIdx: number, subIdx: number} | null>(null);
  const [blocks, setBlocks] = useState<EmailBlock[]>([]);

  useEffect(() => { setMounted(true); }, []);

  const updateBlock = (id: string, updates: Partial<EmailBlock>) => {
    if (selectedSubBlockPath) {
      setBlocks(prev => prev.map(b => {
        if (b.id === selectedSubBlockPath.rowId && b.columns) {
          const newCols = [...b.columns];
          newCols[selectedSubBlockPath.colIdx][selectedSubBlockPath.subIdx] = {
            ...newCols[selectedSubBlockPath.colIdx][selectedSubBlockPath.subIdx],
            ...updates
          };
          return { ...b, columns: newCols };
        }
        return b;
      }));
    } else {
      setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateStyle = (id: string, styleUpdates: any) => {
    if (selectedSubBlockPath) {
      setBlocks(prev => prev.map(b => {
        if (b.id === selectedSubBlockPath.rowId && b.columns) {
          const newCols = [...b.columns];
          const target = newCols[selectedSubBlockPath.colIdx][selectedSubBlockPath.subIdx];
          newCols[selectedSubBlockPath.colIdx][selectedSubBlockPath.subIdx] = {
            ...target,
            style: { ...target.style, ...styleUpdates }
          };
          return { ...b, columns: newCols };
        }
        return b;
      }));
    } else {
      setBlocks((prev) => prev.map((b) => 
        b.id === id ? { ...b, style: { ...b.style, ...styleUpdates } } : b
      ));
    }
  };

  const addBlock = (type: 'text' | 'image' | 'button') => {
    const id = Date.now().toString();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const defaults: any = {
      text: { content: 'New Text Block', style: { fontSize: '16px', color: '#000000', textAlign: 'left', backgroundColor: '#ffffff' } },
      image: { content: 'https://placehold.co/600x200', style: { width: '100%', height: 'auto', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '0px' } },
      button: { content: 'Click Me', link: '#', style: { fontSize: '16px', color: '#ffffff', backgroundColor: '#228be6', textAlign: 'center', borderRadius: '4px', width: 'auto' } }
    };
    
    setBlocks([...blocks, { id, type, ...defaults[type] } as EmailBlock]);
    setSelectedBlockId(id);
    setSelectedSubBlockPath(null);
  };

  const addRow = (columnsCount: number) => {
    const id = Date.now().toString();
    setBlocks([...blocks, {
      id, type: 'row', content: '',
      columns: Array.from({ length: columnsCount }, () => [{
        id: Math.random().toString(),
        type: 'text',
        content: 'Empty Column',
        style: { fontSize: '14px', color: '#999999', textAlign: 'center', width: '100%', height: 'auto' }
      }]),
      style: { width: '100%', height: 'auto', backgroundColor: '#ffffff' }
    } as EmailBlock]);
    setSelectedBlockId(id);
    setSelectedSubBlockPath(null);
  };

  const handleColumnTypeSwitch = (rowId: string, colIndex: number, type: 'text' | 'image' | 'button') => {
    setBlocks((prev) => prev.map((block) => {
      if (block.id === rowId && block.columns) {
        const newColumns = [...block.columns];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const defaults: any = {
          text: { content: 'New Text', style: { fontSize: '14px', color: '#000000', textAlign: 'center' } },
          image: { content: 'https://placehold.co/400x200', style: { width: '100%', height: 'auto', borderRadius: '0px', textAlign: 'center' } },
          button: { content: 'Button', link: '#', style: { fontSize: '14px', color: '#ffffff', backgroundColor: '#228be6', borderRadius: '4px', textAlign: 'center' } }
        };
        newColumns[colIndex] = [{ id: Math.random().toString(), type, ...defaults[type] }];
        return { ...block, columns: newColumns };
      }
      return block;
    }));
    setSelectedSubBlockPath({ rowId, colIdx: colIndex, subIdx: 0 });
  };

  const handleDelete = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
    setSelectedBlockId(null);
    setSelectedSubBlockPath(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setBlocks((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const getActiveData = () => {
    if (selectedSubBlockPath) {
      const row = blocks.find(b => b.id === selectedSubBlockPath.rowId);
      return row?.columns?.[selectedSubBlockPath.colIdx]?.[selectedSubBlockPath.subIdx];
    }
    return blocks.find(b => b.id === selectedBlockId);
  };

  const activeData = getActiveData();
  const parentBlock = blocks.find(b => b.id === selectedBlockId);

  const generateEmailHTML = () => {
    const rows = blocks.map(block => {
      const bgStyle = block.style?.backgroundColor ? `bgcolor="${block.style.backgroundColor}"` : 'bgcolor="#ffffff"';
      
      if (block.type === 'row' && block.columns) {
        const colWidth = Math.floor(100 / block.columns.length);
        const colsHtml = block.columns.map(colBlocks => {
          const innerContent = colBlocks.map(b => {
            if (b.type === 'text') return `<div style="color:${b.style.color}; font-size:${b.style.fontSize}; text-align:${b.style.textAlign}; padding:10px;">${b.content}</div>`;
            if (b.type === 'button') return `<div style="text-align:${b.style.textAlign}; padding:10px;"><a href="${b.link}" style="background-color:${b.style.backgroundColor}; color:${b.style.color}; padding:10px 20px; text-decoration:none; border-radius:${b.style.borderRadius}; display:inline-block; font-size:${b.style.fontSize};">${b.content}</a></div>`;
            return `<div style="text-align:${b.style.textAlign || 'center'}; padding:10px;"><img src="${b.content}" style="width:${b.style.width || '100%'}; height:${b.style.height || 'auto'}; border-radius:${b.style.borderRadius || '0px'}; display:inline-block;" /></div>`;
          }).join('');
          return `<td width="${colWidth}%" valign="top">${innerContent}</td>`;
        }).join('');
        return `<tr><td ${bgStyle}><table width="100%" border="0" cellspacing="0" cellpadding="0"><tr>${colsHtml}</tr></table></td></tr>`;
      }

      if (block.type === 'text') {
        return `<tr><td ${bgStyle} style="padding:20px; color:${block.style.color}; font-size:${block.style.fontSize}; text-align:${block.style.textAlign};">${block.content}</td></tr>`;
      }
      
      if (block.type === 'button') {
        return `<tr><td ${bgStyle} align="${block.style.textAlign}" style="padding:20px;"><a href="${block.link}" style="background-color:${block.style.backgroundColor}; color:${block.style.color}; padding:12px 24px; text-decoration:none; border-radius:${block.style.borderRadius}; display:inline-block; font-weight:bold;">${block.content}</a></td></tr>`;
      }

      return `<tr><td ${bgStyle} align="${block.style.textAlign || 'center'}" style="padding:10px;"><img src="${block.content}" style="width:${block.style.width || '100%'}; height:${block.style.height || 'auto'}; border-radius:${block.style.borderRadius || '0px'}; display:inline-block;" /></td></tr>`;
    }).join('');
    
    return `<!DOCTYPE html><html><body style="margin:0;padding:0;background-color:${globalBg};"><table align="center" width="600" border="0" cellspacing="0" cellpadding="0" style="margin: 0 auto; table-layout: fixed; background-color: #ffffff;">${rows}</table></body></html>`;
  };

  const handleLivePreview = () => {
    const html = generateEmailHTML();
    const previewWindow = window.open('', '_blank');
    if (previewWindow) {
      previewWindow.document.write(html);
      previewWindow.document.close();
    } else {
      alert('Please allow pop-ups to see the live preview.');
    }
  };

  if (!mounted) return null;

  return (
    <Container size="xl" py="xl">
      <Grid gutter="xl">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <Box p="xl" style={{ backgroundColor: globalBg, minHeight: '700px', borderRadius: '8px', overflow: 'auto' }}>
              <SortableContext items={blocks} strategy={verticalListSortingStrategy}>
                <Stack gap={0} style={{ width: '600px', margin: '0 auto', backgroundColor: '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                  {blocks.map((block) => (
                    <SortableBlock 
                      key={block.id} 
                      block={block} 
                      isSelected={selectedBlockId === block.id}
                      onSelect={() => { setSelectedBlockId(block.id); setSelectedSubBlockPath(null); }}
                      onDelete={handleDelete}
                      onAddChild={handleColumnTypeSwitch}
                      onSelectSubBlock={(colIdx, subIdx) => {
                        setSelectedBlockId(block.id);
                        setSelectedSubBlockPath({ rowId: block.id, colIdx, subIdx });
                      }}
                    />
                  ))}
                </Stack>
              </SortableContext>
            </Box>
          </DndContext>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack className="sticky top-4">
            <Paper p="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text fw={700} size="sm">Actions</Text>
                <Group gap="xs">
                  <Button variant="light" color="indigo" size="xs" onClick={handleLivePreview} leftSection={<IconExternalLink size={14} />}>
                    Preview
                  </Button>
                  <CopyButton value={generateEmailHTML()}>
                    {({ copied, copy }) => (
                      <Button color={copied ? 'teal' : 'blue'} onClick={copy} size="xs">
                        {copied ? 'Copied' : 'Get HTML'}
                      </Button>
                    )}
                  </CopyButton>
                </Group>
              </Group>
              <ColorInput label="Page Background" size="xs" value={globalBg} onChange={setGlobalBg} />
            </Paper>

            <Paper p="md" withBorder>
              <Text fw={700} mb="xs" size="sm">Library</Text>
              <Stack gap="xs">
                <Group grow>
                  <Button variant="light" color='blue' size="xs" onClick={() => addBlock('text')} leftSection={<IconLetterT size={14}/>}>Text</Button>
                  <Button variant="light" size="xs" color="green" onClick={() => addBlock('image')} leftSection={<IconPhoto size={14}/>}>Image</Button>
                  <Button variant="light" size="xs" color="orange" onClick={() => addBlock('button')} leftSection={<IconRectangle size={14}/>}>Button</Button>
                </Group>
                <Group grow>
                  <Button variant="outline" size="xs" color="gray" onClick={() => addRow(2)} leftSection={<IconColumns size={14}/>}>2 Col</Button>
                  <Button variant="outline" size="xs" color="gray" onClick={() => addRow(3)} leftSection={<IconLayoutColumns size={14}/>}>3 Col</Button>
                </Group>
              </Stack>

              <Divider label="Properties" labelPosition="center" my="lg" />

              {activeData ? (
                <Stack gap="md">
                  {parentBlock && (
                    <ColorInput 
                      label="Section Background" 
                      size="xs" 
                      value={parentBlock.style?.backgroundColor || '#ffffff'} 
                      onChange={(val) => updateStyle(parentBlock.id, { backgroundColor: val })} 
                    />
                  )}

                  {activeData.type !== 'row' && (
                    <>
                      <Box>
                        <Text size="xs" fw={500} mb={5}>Alignment</Text>
                        <SegmentedControl
                          fullWidth size="xs"
                          value={activeData.style.textAlign || 'left'}
                          onChange={(val) => updateStyle(activeData.id, { textAlign: val })}
                          data={[
                            { label: <Center><IconAlignLeft size={14}/></Center>, value: 'left' },
                            { label: <Center><IconAlignCenter size={14}/></Center>, value: 'center' },
                            { label: <Center><IconAlignRight size={14}/></Center>, value: 'right' },
                          ]}
                        />
                      </Box>

                      {activeData.type === 'text' && (
                        <>
                          <TextInput label="Content" size="sm" value={activeData.content} onChange={(e) => updateBlock(activeData.id, { content: e.target.value })} />
                          <Group grow>
                            <TextInput label="Size" size="xs" value={activeData.style.fontSize} onChange={(e) => updateStyle(activeData.id, { fontSize: e.target.value })} />
                            <ColorInput label="Color" size="xs" value={activeData.style.color} onChange={(val) => updateStyle(activeData.id, { color: val })} />
                          </Group>
                        </>
                      )}

                      {activeData.type === 'image' && (
                        <Stack gap="sm">
                          <TextInput label="Image URL" size="sm" value={activeData.content} onChange={(e) => updateBlock(activeData.id, { content: e.target.value })} />
                          <ImageUploader onUploadSuccess={(url) => updateBlock(activeData.id, { content: url })} />
                          <Group grow>
                            <TextInput label="Width" size="xs" value={activeData.style.width} onChange={(e) => updateStyle(activeData.id, { width: e.target.value })} />
                            <TextInput label="Height" placeholder="auto" size="xs" value={activeData.style.height} onChange={(e) => updateStyle(activeData.id, { height: e.target.value })} />
                          </Group>
                          <TextInput label="Corner Radius" placeholder="e.g. 10px" size="xs" value={activeData.style.borderRadius} onChange={(e) => updateStyle(activeData.id, { borderRadius: e.target.value })} />
                        </Stack>
                      )}

                      {activeData.type === 'button' && (
                        <Stack gap="xs">
                          <TextInput label="Button Text" size="sm" value={activeData.content} onChange={(e) => updateBlock(activeData.id, { content: e.target.value })} />
                          <TextInput label="Link URL" placeholder="https://" size="sm" value={activeData.link} onChange={(e) => updateBlock(activeData.id, { link: e.target.value })} />
                          <Group grow>
                            <ColorInput label="Btn Color" size="xs" value={activeData.style.backgroundColor} onChange={(val) => updateStyle(activeData.id, { backgroundColor: val })} />
                            <ColorInput label="Text Color" size="xs" value={activeData.style.color} onChange={(val) => updateStyle(activeData.id, { color: val })} />
                          </Group>
                          <Group grow>
                            <TextInput label="Font Size" size="xs" value={activeData.style.fontSize} onChange={(e) => updateStyle(activeData.id, { fontSize: e.target.value })} />
                            <TextInput label="Radius" size="xs" value={activeData.style.borderRadius} onChange={(e) => updateStyle(activeData.id, { borderRadius: e.target.value })} />
                          </Group>
                        </Stack>
                      )}
                    </>
                  )}
                  <Button variant="light" color="red" size="xs" leftSection={<IconTrash size={14}/>} onClick={() => handleDelete(selectedBlockId!)}>Delete Section</Button>
                </Stack>
              ) : (
                <Text c="dimmed" ta="center" py="xl" size="sm">Select a block to customize</Text>
              )}
            </Paper>
          </Stack>
        </Grid.Col>
      </Grid>
    </Container>
  );
}