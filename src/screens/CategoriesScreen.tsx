import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Edit3, Plus, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryIcon } from '../components/Assets';
import {
  BottomSheet,
  ConfirmDialog,
  EmptyStateView,
  FloatingInput,
} from '../components/CommonUI';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, PASTEL_COLORS, RADII } from '../theme/tokens';
import { Category, CategoryIconName, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Categories'>;

const ICON_OPTIONS: CategoryIconName[] = [
  'briefcase',
  'palette',
  'heart',
  'book',
  'code',
  'shopping',
  'dumbbell',
  'star',
];

export const CategoriesScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const {
    categories,
    tasks,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useApp();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(PASTEL_COLORS[0].hex);
  const [icon, setIcon] = useState<CategoryIconName>('briefcase');
  const [nameError, setNameError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setColor(PASTEL_COLORS[0].hex);
    setIcon('briefcase');
    setNameError(null);
    setSheetOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setColor(cat.color);
    setIcon(cat.icon);
    setNameError(null);
    setSheetOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setNameError('Category name is required.');
      return;
    }
    if (editing) {
      const { error } = await updateCategory(editing.id, name, color, icon);
      if (error) showToast(error, 'error');
      else {
        showToast('Category updated!');
        setSheetOpen(false);
      }
    } else {
      const { error } = await createCategory(name, color, icon);
      if (error) showToast(error, 'error');
      else {
        showToast('Category added!');
        setSheetOpen(false);
      }
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    const target = deleting;
    setDeleting(null);
    const { error } = await deleteCategory(target.id);
    if (error) showToast(error, 'error');
    else showToast('Category deleted', 'info');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.iconBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ArrowLeft size={20} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={openCreate} style={styles.addBtn}>
            <Plus size={16} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Category</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>
          Cate<Text style={styles.italic}>gories</Text>
        </Text>

        {categories.length === 0 ? (
          <EmptyStateView
            title="No categories yet"
            subtitle="Create pastel categories to color-code your tasks."
            actionLabel="Add Category"
            onAction={openCreate}
          />
        ) : (
          <View style={styles.list}>
            {categories.map((cat) => {
              const count = tasks.filter((t) => t.category_id === cat.id).length;
              return (
                <View
                  key={cat.id}
                  style={[styles.card, { backgroundColor: cat.color }]}
                >
                  <View style={styles.cardLeft}>
                    <View style={styles.blobIcon}>
                      <CategoryIcon name={cat.icon} size={20} color={COLORS.ink} />
                    </View>
                    <View>
                      <Text style={styles.catName}>{cat.name}</Text>
                      <Text style={styles.catCount}>
                        {count} {count === 1 ? 'task' : 'tasks'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      onPress={() => openEdit(cat)}
                      style={styles.smallBtn}
                    >
                      <Edit3 size={16} color={COLORS.ink} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setDeleting(cat)}
                      style={styles.smallBtn}
                    >
                      <Trash2 size={16} color={COLORS.ink} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
      >
        <FloatingInput
          label="Category Name"
          value={name}
          onChangeText={(v) => {
            setName(v);
            if (nameError) setNameError(null);
          }}
          placeholder="e.g. Fitness"
          error={nameError}
        />

        <View style={{ gap: 8 }}>
          <Text style={[styles.subLabel, { color: theme.text }]}>
            Pastel Color
          </Text>
          <View style={styles.paletteRow}>
            {PASTEL_COLORS.map((p) => {
              const active = color === p.hex;
              return (
                <TouchableOpacity
                  key={p.hex}
                  onPress={() => setColor(p.hex)}
                  style={[
                    styles.swatch,
                    { backgroundColor: p.hex },
                    active && styles.swatchActive,
                  ]}
                />
              );
            })}
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <Text style={[styles.subLabel, { color: theme.text }]}>Icon</Text>
          <View style={styles.iconsRow}>
            {ICON_OPTIONS.map((ic) => {
              const active = icon === ic;
              return (
                <TouchableOpacity
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={[
                    styles.iconOption,
                    {
                      backgroundColor: active ? color : theme.surface,
                      borderColor: active ? COLORS.ink : theme.border,
                    },
                  ]}
                >
                  <CategoryIcon
                    name={ic}
                    size={18}
                    color={active ? COLORS.ink : theme.text}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>
            {editing ? 'Save Category' : 'Create Category'}
          </Text>
        </TouchableOpacity>
      </BottomSheet>

      <ConfirmDialog
        visible={Boolean(deleting)}
        title="Delete category?"
        message={`Remove "${deleting?.name}"? Tasks in this category will stay intact.`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  addBtnText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: '#FFFFFF',
  },
  title: {
    fontFamily: FONTS.headingBold,
    fontSize: 36,
  },
  italic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 40,
    fontStyle: 'italic',
  },
  list: {
    gap: 12,
  },
  card: {
    borderRadius: RADII.card,
    borderWidth: 1.6,
    borderColor: COLORS.ink,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  blobIcon: {
    width: 44,
    height: 44,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderWidth: 1.3,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontFamily: FONTS.headingBold,
    fontSize: 18,
    color: COLORS.ink,
  },
  catCount: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.ink,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderWidth: 1.2,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  paletteRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
  },
  swatchActive: {
    borderWidth: 3,
    transform: [{ scale: 1.12 }],
  },
  iconsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    backgroundColor: COLORS.ink,
    height: 52,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    fontFamily: FONTS.headingBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
