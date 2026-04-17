import db from '../db/index.js'
import { carsTable } from '../models/car.model.js'
import {eq} from 'drizzle-orm'

export async function createCar(name,brand,pricePerDay,available){
     const car = await db.insert(carsTable)
                 .values({
                    name,
                    brand,
                    pricePerDay,
                    available
                 }).returning({id:carsTable.id})

    return car
}

export async function getAllCars(){
    const cars = await db.select({
        id: carsTable.id,
        name: carsTable.name,
        brand: carsTable.brand,
        pricePerDay: carsTable.pricePerDay,
        available: carsTable.available,
    }).from(carsTable)

    return cars
}

export async function getCarById(id){
    const [car] = await db.
        select({
            id: carsTable.id,
            name: carsTable.name,
            brand: carsTable.brand,
            pricePerDay: carsTable.pricePerDay,
            available: carsTable.available,
        }).from(carsTable)
        .where(eq(carsTable.id, id))
   
        return car
}


export async function updateCar(id, updateData) {
  const result = await db
    .update(carsTable)
    .set(updateData)
    .where(eq(carsTable.id, id))
    .returning();

  if (result.length === 0) {
    return null;
  }

  return result[0];
}

export async function deleteCarDetails(id) {
    const result = await db
    .delete(carsTable)
    .where(eq(carsTable.id,id))
    .returning({id:carsTable.id})

    if(result.length===0){
         return null
    }
    return result[0];
}