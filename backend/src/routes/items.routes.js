import { Router } from "express";
import {
  createItem,
  deleteItem,
  getItem,
  getItems,
  patchItem,
  updateItem,
} from "../controllers/items.controller.js";

const router = Router();

router.get("/", getItems);
router.get("/:id", getItem);
router.post("/", createItem);
router.put("/:id", updateItem);
router.patch("/:id", patchItem);
router.delete("/:id", deleteItem);

export default router;
