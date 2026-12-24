import { ProductItem, UserInfo } from "@/types/types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";



export default function OrderedHistoryScreen() {
    const { isDark } = useTheme();
    const [user, setUser] = useState<UserInfo>();
    const [orderedItems, setOrderedItems] = useState<ProductItem[]>();



    useEffect(() => {
        const getCurrentUser = async () => {
            let userId = 0;
            const getUserId: string | null = await AsyncStorage.getItem("userId");
            if (getUserId != null) userId = parseInt(getUserId);

            const usersApi = process.env.EXPO_PUBLIC_USERS;
            if (!usersApi) return null;

            const res = await fetch(usersApi);
            const data: UserInfo[] = await res.json();
            const user = data.filter((p) => p.id == userId);

            setUser(user[0]);
            setOrderedItems(user[0].orderdOrders)

            if (!user) {
                Alert.alert("Couldn't fetch user data");
                router.replace("/");
                return null;
            }


        };

        getCurrentUser()
    }, [user])

    const deleteFromOrderedHistory = async (id: number) => {

        if (!user) return undefined;

        const currentOrdered = user.orderdOrders ?? [];
        const updatedOrdered = currentOrdered.filter((p) => p.id !== id);

        const updatedUserObject: UserInfo = {
            ...user,
            orderdOrders: updatedOrdered,
        };

        const res = await fetch(`${process.env.EXPO_PUBLIC_USERS}/${user.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(updatedUserObject),
        });

        if (!res.ok) {
            Alert.alert("Failed to update database");
        } else {

            Alert.alert("Item removed from your order history");
        }
    };

    const reorderItem = async (item: ProductItem) => {

        if (!user) return undefined;

        const updatedOrders = [...(user.orders ?? []), item];
        const updatedUserObject: UserInfo = {
            ...user,
            orders: updatedOrders,
        };

        const res = await fetch(`${process.env.EXPO_PUBLIC_USERS}/${user.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(updatedUserObject),
        });

        if (!res.ok) {
            Alert.alert("Failed to add item to active orders");
        } else {
            Alert.alert("Added back to My Orders");
        }
    };

    const totalSpent = orderedItems?.reduce(
        (sum, item) => sum + (item.price || 0),
        0,
    );

    if (!orderedItems) return undefined;

    return (
        <View style={[styles.container, isDark && styles.containerDark]}>
            <View style={styles.headerRow}>
                <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>
                    Ordered History
                </Text>
                <Text style={[styles.itemCount, isDark && styles.itemCountDark]}>
                    {orderedItems?.length} {orderedItems?.length === 1 ? "order" : "orders"}
                </Text>
            </View>

            <FlatList
                data={orderedItems}
                keyExtractor={(item, index) => `${index}`}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.listContainer,
                    orderedItems.length > 0
                        ? { paddingBottom: 150 }
                        : { paddingBottom: 90 },
                ]}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons
                            name="package-variant-closed"
                            size={44}
                            color={isDark ? "#A0A0A5" : "#8E8E93"}
                        />
                        <Text style={[styles.emptyTitle, isDark && styles.emptyTitleDark]}>
                            No past orders yet
                        </Text>
                    </View>
                }
                renderItem={({ item: p }) => (
                    <View style={[styles.card, isDark && styles.cardDark]}>
                        <View style={styles.orderTopRow}>
                            <Text
                                style={[styles.orderIdText, isDark && styles.orderIdTextDark]}
                            >
                                Order #{p.id}
                            </Text>
                            <View style={styles.actionsRow}>
                                <Pressable
                                    onPress={() => reorderItem(p)}
                                    style={[styles.reorderChip, isDark && styles.reorderChipDark]}
                                >
                                    <MaterialCommunityIcons
                                        name="repeat"
                                        size={15}
                                        color={isDark ? "#D0BCFF" : "#5B1D88"}
                                    />
                                    <Text
                                        style={[
                                            styles.reorderText,
                                            isDark && styles.reorderTextDark,
                                        ]}
                                    >
                                        Order Again
                                    </Text>
                                </Pressable>
                                <MaterialCommunityIcons
                                    name="trash-can-outline"
                                    color="#FF3B30"
                                    size={22}
                                    onPress={() => p.id != null && deleteFromOrderedHistory(p.id)}
                                />
                            </View>
                        </View>

                        <View style={[styles.divider, isDark && styles.dividerDark]} />

                        <View style={styles.productRow}>
                            <Image
                                source={{
                                    uri:
                                        p.images && p.images[0]
                                            ? p.images[0]
                                            : "https://via.placeholder.com/100",
                                }}
                                style={[styles.image, isDark && styles.imageDark]}
                                resizeMode="contain"
                            />

                            <View style={styles.detailsContainer}>
                                <Text style={styles.brandText}>{p.brand}</Text>
                                <Text
                                    style={[styles.titleText, isDark && styles.titleTextDark]}
                                    numberOfLines={1}
                                >
                                    {p.title}
                                </Text>
                                <Text
                                    style={[
                                        styles.descriptionText,
                                        isDark && styles.descriptionTextDark,
                                    ]}
                                    numberOfLines={2}
                                >
                                    {p.description}
                                </Text>
                                <Text
                                    style={[styles.priceText, isDark && styles.priceTextDark]}
                                >
                                    {p.price} €
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
            />

            {orderedItems.length > 0 && (
                <View
                    style={[
                        styles.checkoutContainer,
                        isDark && styles.checkoutContainerDark,
                    ]}
                >
                    <View style={styles.totalRow}>
                        <Text style={[styles.totalLabel, isDark && styles.totalLabelDark]}>
                            Total Ordered
                        </Text>
                        <Text style={[styles.totalPrice, isDark && styles.totalPriceDark]}>
                            {totalSpent?.toFixed(2)} €
                        </Text>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingTop: 50,
    },
    containerDark: {
        backgroundColor: "#121212",
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#1C1C1E",
    },
    headerTitleDark: {
        color: "#F4F4F4",
    },
    itemCount: {
        fontSize: 14,
        color: "#8E8E93",
        fontWeight: "600",
    },
    itemCountDark: {
        color: "#A0A0A5",
    },
    listContainer: {
        paddingBottom: 40,
    },
    emptyState: {
        alignItems: "center",
        marginTop: 80,
        gap: 10,
    },
    emptyTitle: {
        fontSize: 15,
        fontWeight: "600",
        color: "#8E8E93",
    },
    emptyTitleDark: {
        color: "#A0A0A5",
    },
    card: {
        backgroundColor: "#F8F8FA",
        borderRadius: 16,
        padding: 14,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#EFEFF1",
    },
    cardDark: {
        backgroundColor: "#1E1E22",
        borderColor: "#2C2C30",
    },
    orderTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    orderIdText: {
        fontSize: 13,
        fontWeight: "bold",
        color: "#5B1D88",
    },
    orderIdTextDark: {
        color: "#D0BCFF",
    },
    actionsRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    reorderChip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: "#EFE7F6",
    },
    reorderChipDark: {
        backgroundColor: "#2E2340",
    },
    reorderText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#5B1D88",
    },
    reorderTextDark: {
        color: "#D0BCFF",
    },
    divider: {
        height: 1,
        backgroundColor: "#EFEFF1",
        marginBottom: 12,
    },
    dividerDark: {
        backgroundColor: "#2C2C30",
    },
    productRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    image: {
        width: 75,
        height: 75,
        borderRadius: 12,
        backgroundColor: "#FFFFFF",
        marginRight: 12,
    },
    imageDark: {
        backgroundColor: "#2C2C30",
    },
    detailsContainer: {
        flex: 1,
        justifyContent: "center",
    },
    brandText: {
        fontSize: 10,
        color: "#8E8E93",
        marginBottom: 2,
        textTransform: "uppercase",
        fontWeight: "700",
    },
    titleText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#1C1C1E",
        marginBottom: 2,
    },
    titleTextDark: {
        color: "#E0E0E0",
    },
    descriptionText: {
        fontSize: 11,
        color: "#636366",
        marginBottom: 6,
    },
    descriptionTextDark: {
        color: "#A0A0A5",
    },
    priceText: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#5B1D88",
    },
    priceTextDark: {
        color: "#D0BCFF",
    },
    checkoutContainer: {
        position: "absolute",
        bottom: 50,
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: "#EFEFF1",
        zIndex: 5,
    },
    checkoutContainerDark: {
        backgroundColor: "#121212",
        borderTopColor: "#2C2C30",
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    totalLabel: {
        fontSize: 14,
        color: "#8E8E93",
        fontWeight: "600",
    },
    totalLabelDark: {
        color: "#A0A0A5",
    },
    totalPrice: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1C1C1E",
    },
    totalPriceDark: {
        color: "#F4F4F4",
    },
});