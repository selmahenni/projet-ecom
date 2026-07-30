import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { toOrderDTO, STATUS_FROM_DTO, type OrderStatusDTO } from "../lib/dto";

/**
 * Contrôleur des commandes — réception (client) et validation (admin) via Prisma.
 */

/** Un article de commande transmis par le client. */
interface OrderItemBody {
  title: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

/** Corps attendu lors de la création d'une commande. */
interface CreateOrderBody {
  customer?: {
    fullName?: string;
    phone?: string;
    wilaya?: string;
    address?: string;
  };
  items?: OrderItemBody[];
  total?: number;
}

/**
 * Liste toutes les commandes (les plus récentes d'abord), avec leurs articles.
 *
 * @param _req - Requête Express (non utilisée).
 * @param res  - Réponse Express.
 */
export const getAllOrders = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json(orders.map(toOrderDTO));
  } catch (error) {
    console.error("[OrderController] getAllOrders —", error);
    res.status(500).json({ message: "Erreur lors de la récupération des commandes." });
  }
};

/**
 * Crée une commande (paiement à la livraison) et ses articles en une transaction.
 *
 * @param req - Requête Express ; corps `CreateOrderBody` attendu.
 * @param res - Réponse Express.
 */
export const createOrder = async (
  req: Request<unknown, unknown, CreateOrderBody>,
  res: Response,
): Promise<void> => {
  try {
    const { customer, items, total } = req.body;

    if (
      !customer?.fullName?.trim() ||
      !customer.phone?.trim() ||
      !customer.wilaya?.trim() ||
      !customer.address?.trim()
    ) {
      res.status(400).json({ message: "Coordonnées client incomplètes." });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ message: "La commande ne contient aucun article." });
      return;
    }

    const order = await prisma.order.create({
      data: {
        status: "PENDING",
        customerName: customer.fullName.trim(),
        customerPhone: customer.phone.trim(),
        wilayaCode: customer.wilaya.trim(),
        address: customer.address.trim(),
        totalAmount: typeof total === "number" ? total : 0,
        items: {
          create: items.map((item) => ({
            title: item.title,
            imageUrl: item.image,
            unitPrice: item.price,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    res.status(201).json(toOrderDTO(order));
  } catch (error) {
    console.error("[OrderController] createOrder —", error);
    res.status(500).json({ message: "Erreur lors de la création de la commande." });
  }
};

/**
 * Met à jour le statut d'une commande (validation, expédition, livraison, annulation).
 *
 * @param req - Requête Express ; `req.params.id` et `req.body.status` (DTO) attendus.
 * @param res - Réponse Express.
 */
export const updateOrderStatus = async (
  req: Request<{ id: string }, unknown, { status?: OrderStatusDTO }>,
  res: Response,
): Promise<void> => {
  try {
    const statusDTO = req.body.status;
    if (!statusDTO || !(statusDTO in STATUS_FROM_DTO)) {
      res.status(400).json({ message: "Statut de commande invalide." });
      return;
    }

    const order = await prisma.order.update({
      where: { id: BigInt(req.params.id) },
      data: { status: STATUS_FROM_DTO[statusDTO] },
      include: { items: true },
    });
    res.status(200).json(toOrderDTO(order));
  } catch (error) {
    console.error("[OrderController] updateOrderStatus —", error);
    res.status(404).json({ message: "Commande introuvable ou mise à jour impossible." });
  }
};
