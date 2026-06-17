import { RowDataPacket, ResultSetHeader } from 'mysql2';
import pool from '../config/database';

export interface ShippingZone {
  id?: number;
  name: string;
  price: number;
  delivery_time: string;
  is_cantonal_head: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface ShippingZoneRow extends RowDataPacket, ShippingZone {}

export class ShippingZoneModel {
  static async findAll(): Promise<ShippingZone[]> {
    const [rows] = await pool.execute<ShippingZoneRow[]>(
      'SELECT * FROM shipping_zones ORDER BY is_cantonal_head DESC, name ASC'
    );
    return rows;
  }

  static async findById(id: number): Promise<ShippingZone | null> {
    const [rows] = await pool.execute<ShippingZoneRow[]>(
      'SELECT * FROM shipping_zones WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async create(shippingZone: Omit<ShippingZone, 'id' | 'created_at' | 'updated_at'>): Promise<ShippingZone> {
    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO shipping_zones (name, price, delivery_time, is_cantonal_head) VALUES (?, ?, ?, ?)',
      [shippingZone.name, shippingZone.price, shippingZone.delivery_time, shippingZone.is_cantonal_head]
    );

    const newShippingZone = await this.findById(result.insertId);
    if (!newShippingZone) {
      throw new Error('Failed to create shipping zone');
    }
    return newShippingZone;
  }

  static async update(id: number, shippingZone: Partial<Omit<ShippingZone, 'id' | 'created_at' | 'updated_at'>>): Promise<ShippingZone | null> {
    const fields = [];
    const values = [];

    if (shippingZone.name !== undefined) {
      fields.push('name = ?');
      values.push(shippingZone.name);
    }
    if (shippingZone.price !== undefined) {
      fields.push('price = ?');
      values.push(shippingZone.price);
    }
    if (shippingZone.delivery_time !== undefined) {
      fields.push('delivery_time = ?');
      values.push(shippingZone.delivery_time);
    }
    if (shippingZone.is_cantonal_head !== undefined) {
      fields.push('is_cantonal_head = ?');
      values.push(shippingZone.is_cantonal_head);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    await pool.execute(
      `UPDATE shipping_zones SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  }

  static async delete(id: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
      'DELETE FROM shipping_zones WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  static async findByCantonalHead(isCantonalHead: boolean): Promise<ShippingZone[]> {
    const [rows] = await pool.execute<ShippingZoneRow[]>(
      'SELECT * FROM shipping_zones WHERE is_cantonal_head = ? ORDER BY name ASC',
      [isCantonalHead]
    );
    return rows;
  }
}