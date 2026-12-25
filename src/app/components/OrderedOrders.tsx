import { OrderdOrders, ProductItem, UserInfo } from "@/types/types";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Print from "expo-print";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";

export default function OrderedHistoryScreen() {
    const { isDark } = useTheme();
    const [user, setUser] = useState<UserInfo>();
    const [orderedItems, setOrderedItems] = useState<OrderdOrders[]>();
    const [selectedPrinter, setSelectedPrinter] = useState<Print.Printer | undefined>();

    useEffect(() => {
        const getCurrentUser = async () => {
            let userId = 0;
            const getUserId: string | null = await AsyncStorage.getItem("userId");
            if (getUserId != null) userId = parseInt(getUserId, 10);

            const usersApi = process.env.EXPO_PUBLIC_USERS;
            if (!usersApi) return null;

            const res = await fetch(usersApi);
            const data: UserInfo[] = await res.json();
            const matched = data.filter((p) => p.id == userId);

            if (!matched[0]) {
                Alert.alert("Couldn't fetch user data");
                router.replace("/");
                return null;
            }

            setUser(matched[0]);
            setOrderedItems(matched[0].orderdOrders);
        };

        getCurrentUser();
    }, []);

    const deleteFromOrderedHistory = async (orderId: number) => {
        if (!user) return undefined;

        const currentOrdered = user.orderdOrders ?? [];
        const updatedOrdered = currentOrdered.filter((p) => p.id !== orderId);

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
            setUser(updatedUserObject);
            setOrderedItems(updatedOrdered);
            Alert.alert("Order removed from your order history");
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
            setUser(updatedUserObject);
            Alert.alert("Added back to My Orders");
        }
    };

    const buildBonHtml = (order: OrderdOrders, formattedDate: string) => {
        const orderItems = order.orderedOrders ?? [];
        const orderTotal = orderItems.reduce(
            (sum, item) => sum + (item.price || 0),
            0,
        );

        return `
            <html>
                <head>
                    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
                </head>
                <body style="font-family: Helvetica Neue, Arial, sans-serif; padding: 24px;">
                    <h2>Order Bon #${order.id}</h2>
                    <p>Date: ${formattedDate}</p>
                    <table border="1" cellspacing="0" cellpadding="8" width="100%">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Brand</th>
                                <th>Description</th>
                                <th>Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${orderItems
                .map(
                    (item) => `
                                        <tr>
                                            <td>${item.title}</td>
                                            <td>${item.brand ?? ""}</td>
                                            <td>${item.description ?? ""}</td>
                                            <td>${(item.price || 0).toFixed(2)} €</td>
                                        </tr>
                                    `,
                )
                .join("")}
                        </tbody>
                    </table>
                    <h3>Total: ${orderTotal.toFixed(2)} €</h3>
                </body>
            </html>
        `;
    };

    const printBon = async (order: OrderdOrders, formattedDate: string) => {
        const html = buildBonHtml(order, formattedDate);

        await Print.printAsync({
            html,
            printerUrl: selectedPrinter?.url,
        });
    };



    const selectPrinter = async () => {
        const printer = await Print.selectPrinterAsync();
        setSelectedPrinter(printer);
    };

    const totalSpent =
        orderedItems?.reduce(
            (sum, order) =>
                sum +
                (order.orderedOrders ?? []).reduce(
                    (itemSum, item) => itemSum + (item.price || 0),
                    0,
                ),
            0,
        ) ?? 0;

    if (!orderedItems) return undefined;

    return (
        <View style={[styles.container, isDark && styles.containerDark]}>
            <View style={styles.headerRow}>
                <Text style={[styles.headerTitle, isDark && styles.headerTitleDark]}>
                    Ordered History
                </Text>
                <Text style={[styles.itemCount, isDark && styles.itemCountDark]}>
                    {orderedItems.length} {orderedItems.length === 1 ? "order" : "orders"}
                </Text>
            </View>

            <FlatList
                data={orderedItems}
                keyExtractor={(item, index) => `${item.id ?? index}`}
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
                renderItem={({ item: p }) => {
                    const parsedDate = p.orderDate ? new Date(p.orderDate) : null;
                    const formattedDate =
                        parsedDate && !Number.isNaN(parsedDate.getTime())
                            ? parsedDate.toLocaleDateString()
                            : "Unknown date";

                    return (
                        <View style={[styles.card, isDark && styles.cardDark]}>
                            <View style={styles.orderTopRow}>
                                <View>
                                    <Text
                                        style={[
                                            styles.dateHeader,
                                            isDark && styles.dateHeaderDark,
                                        ]}
                                    >
                                        OrderDate: {formattedDate}
                                    </Text>
                                    <Text
                                        style={[
                                            styles.orderIdText,
                                            isDark && styles.orderIdTextDark,
                                        ]}
                                    >
                                        Orders #{p.id}
                                    </Text>
                                </View>

                                <MaterialCommunityIcons
                                    name="trash-can-outline"
                                    color="#FF3B30"
                                    size={22}
                                    onPress={() =>
                                        p.id != null && deleteFromOrderedHistory(p.id)
                                    }
                                />
                            </View>

                            <View style={[styles.divider, isDark && styles.dividerDark]} />

                            {(p.orderedOrders ?? []).map((item, idx) => (
                                <View
                                    key={`${item.id ?? "prod"}-${idx}`}
                                    style={styles.productBlock}
                                >
                                    <View style={styles.actionsRow}>
                                        <Pressable
                                            onPress={() => reorderItem(item)}
                                            style={[
                                                styles.reorderChip,
                                                isDark && styles.reorderChipDark,
                                            ]}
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
                                    </View>

                                    <View style={styles.productRow}>
                                        <Image
                                            source={{
                                                uri:
                                                    item.images && item.images[0]
                                                        ? item.images[0]
                                                        : "https://via.placeholder.com/100",
                                            }}
                                            style={[styles.image, isDark && styles.imageDark]}
                                            resizeMode="contain"
                                        />

                                        <View style={styles.detailsContainer}>
                                            <Text style={styles.brandText}>{item.brand}</Text>
                                            <Text
                                                style={[
                                                    styles.titleText,
                                                    isDark && styles.titleTextDark,
                                                ]}
                                                numberOfLines={1}
                                            >
                                                {item.title}
                                            </Text>
                                            <Text
                                                style={[
                                                    styles.descriptionText,
                                                    isDark && styles.descriptionTextDark,
                                                ]}
                                                numberOfLines={2}
                                            >
                                                {item.description}
                                            </Text>
                                            <Text
                                                style={[
                                                    styles.priceText,
                                                    isDark && styles.priceTextDark,
                                                ]}
                                            >
                                                {item.price} €
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            ))}

                            <View style={styles.printActionsRow}>
                                <Pressable onPress={() => printBon(p, formattedDate)}>
                                    <Text style={[styles.printLink, isDark && styles.printLinkDark]}>
                                        Print bon
                                    </Text>
                                </Pressable>

                                {Platform.OS === "ios" && (
                                    <Pressable onPress={selectPrinter}>
                                        <Text style={[styles.printLink, isDark && styles.printLinkDark]}>
                                            {selectedPrinter
                                                ? `Printer: ${selectedPrinter.name}`
                                                : "Select printer"}
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        </View>
                    );
                }}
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
                            {totalSpent.toFixed(2)} €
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
    dateHeader: {
        fontSize: 13,
        fontWeight: "700",
        color: "#5B1D88",
        marginBottom: 2,
    },
    dateHeaderDark: {
        color: "#D0BCFF",
    },
    orderTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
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
    productBlock: {
        marginBottom: 12,
    },
    actionsRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 12,
        marginBottom: 8,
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
    printActionsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 16,
        marginTop: 8,
    },
    printLink: {
        fontSize: 14,
        fontWeight: "700",
        color: "#5B1D88",
        textDecorationLine: "underline",
        textAlign: "center",
    },
    printLinkDark: {
        color: "#D0BCFF",
    },
});