import { PrismaClient, Role, CustomerType, CustomerStatus, MovementType, ChallanStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Database Seeding...');

  // Clear existing data
  await prisma.salesChallanItem.deleteMany();
  await prisma.salesChallan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.followUpNote.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing database records.');

  // Create Users with hashed passwords
  const passwordHash = await bcrypt.hash('Admin@123', 10);
  const salesPasswordHash = await bcrypt.hash('Sales@123', 10);
  const warehousePasswordHash = await bcrypt.hash('Warehouse@123', 10);
  const accountsPasswordHash = await bcrypt.hash('Accounts@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@company.com',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const salesUser = await prisma.user.create({
    data: {
      name: 'Sarah Sales Manager',
      email: 'sales@company.com',
      passwordHash: salesPasswordHash,
      role: Role.SALES,
    },
  });

  const warehouseUser = await prisma.user.create({
    data: {
      name: 'Wayne Warehouse Supervisor',
      email: 'warehouse@company.com',
      passwordHash: warehousePasswordHash,
      role: Role.WAREHOUSE,
    },
  });

  const accountsUser = await prisma.user.create({
    data: {
      name: 'Alice Accounts Officer',
      email: 'accounts@company.com',
      passwordHash: accountsPasswordHash,
      role: Role.ACCOUNTS,
    },
  });

  console.log('✅ Seeding 4 Role Users Completed.');

  // Create Customers
  const customer1 = await prisma.customer.create({
    data: {
      customerName: 'Rajesh Kumar',
      businessName: 'Apex Distributors Ltd',
      mobileNumber: '+919876543210',
      email: 'rajesh@apexdist.com',
      gstNumber: '27AAAAA0000A1Z5',
      customerType: CustomerType.DISTRIBUTOR,
      status: CustomerStatus.ACTIVE,
      address: 'Plot 45, Industrial Area, Sector 62, Noida, UP',
      notes: 'Key distributor for Northern region.',
      followUpDate: new Date(Date.now() + 86400000 * 3), // 3 days in future
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      customerName: 'Priya Sharma',
      businessName: 'Metro Retail Hub',
      mobileNumber: '+919811223344',
      email: 'priya@metroretail.in',
      gstNumber: '07BBBCC1111B1Z2',
      customerType: CustomerType.RETAIL,
      status: CustomerStatus.ACTIVE,
      address: 'Shop 12, Main Market, Connaught Place, New Delhi',
      notes: 'Interested in bulk wireless accessories.',
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      customerName: 'Anil Verma',
      businessName: 'Verma Wholesale Enterprise',
      mobileNumber: '+919988776655',
      email: 'anil@vermawholesale.com',
      gstNumber: '19CCCDD2222C1Z8',
      customerType: CustomerType.WHOLESALE,
      status: CustomerStatus.LEAD,
      address: '22 MG Road, Commercial Enclave, Bangalore, KA',
      notes: 'Requires custom payment terms discussion.',
      followUpDate: new Date(Date.now() + 86400000 * 1), // Tomorrow
    },
  });

  console.log('✅ Seeding Customers Completed.');

  // Create Follow-up Notes
  await prisma.followUpNote.create({
    data: {
      customerId: customer1.id,
      note: 'Discussed Q3 quarterly supply agreement. Client requested 5% extra discount.',
      followUpDate: new Date(Date.now() + 86400000 * 3),
      createdBy: salesUser.id,
    },
  });

  await prisma.followUpNote.create({
    data: {
      customerId: customer3.id,
      note: 'Initial phone call completed. Shared product catalog via email.',
      createdBy: salesUser.id,
    },
  });

  console.log('✅ Seeding Follow-Up Notes Completed.');

  // Create Products
  const prod1 = await prisma.product.create({
    data: {
      productName: 'Wireless Optical Mouse',
      sku: 'WM-001',
      category: 'Electronics',
      unitPrice: 599.0,
      currentStock: 45,
      minimumStockAlertQuantity: 10,
      warehouseLocation: 'Rack A-12',
    },
  });

  const prod2 = await prisma.product.create({
    data: {
      productName: 'Mechanical RGB Keyboard',
      sku: 'KB-502',
      category: 'Electronics',
      unitPrice: 2499.0,
      currentStock: 8, // Low stock!
      minimumStockAlertQuantity: 15,
      warehouseLocation: 'Rack A-15',
    },
  });

  const prod3 = await prisma.product.create({
    data: {
      productName: 'Ergonomic Mesh Chair',
      sku: 'FUR-801',
      category: 'Furniture',
      unitPrice: 7999.0,
      currentStock: 25,
      minimumStockAlertQuantity: 5,
      warehouseLocation: 'Bay B-04',
    },
  });

  const prod4 = await prisma.product.create({
    data: {
      productName: 'USB-C Fast Charging Hub (7-in-1)',
      sku: 'HUB-701',
      category: 'Accessories',
      unitPrice: 1299.0,
      currentStock: 0, // Out of stock!
      minimumStockAlertQuantity: 10,
      warehouseLocation: 'Rack C-02',
    },
  });

  console.log('✅ Seeding Products Completed.');

  // Log Initial Stock Movements
  await prisma.stockMovement.createMany({
    data: [
      {
        productId: prod1.id,
        quantityChanged: 50,
        movementType: MovementType.IN,
        reason: 'Initial Ingestion Batch #101',
        createdBy: warehouseUser.id,
      },
      {
        productId: prod2.id,
        quantityChanged: 20,
        movementType: MovementType.IN,
        reason: 'Initial Ingestion Batch #102',
        createdBy: warehouseUser.id,
      },
      {
        productId: prod3.id,
        quantityChanged: 30,
        movementType: MovementType.IN,
        reason: 'Initial Furniture Stock Shipment',
        createdBy: warehouseUser.id,
      },
    ],
  });

  console.log('✅ Seeding Initial Stock Movements Completed.');

  // Create Confirmed Sales Challan with Snapshot Product Details
  const challan1 = await prisma.salesChallan.create({
    data: {
      challanNumber: 'CH-2026-00001',
      customerId: customer1.id,
      totalQuantity: 5,
      totalAmount: 2995.0,
      status: ChallanStatus.CONFIRMED,
      createdBy: salesUser.id,
      items: {
        create: [
          {
            productId: prod1.id,
            productNameSnapshot: prod1.productName,
            skuSnapshot: prod1.sku,
            unitPriceSnapshot: prod1.unitPrice,
            quantity: 5,
            totalPriceSnapshot: prod1.unitPrice * 5,
          },
        ],
      },
    },
  });

  // Log corresponding OUT movement for confirmed challan
  await prisma.stockMovement.create({
    data: {
      productId: prod1.id,
      quantityChanged: 5,
      movementType: MovementType.OUT,
      reason: `Sales Challan Confirmation #${challan1.challanNumber}`,
      createdBy: salesUser.id,
    },
  });

  // Create Draft Sales Challan
  await prisma.salesChallan.create({
    data: {
      challanNumber: 'CH-2026-00002',
      customerId: customer2.id,
      totalQuantity: 2,
      totalAmount: 4998.0,
      status: ChallanStatus.DRAFT,
      createdBy: salesUser.id,
      items: {
        create: [
          {
            productId: prod2.id,
            productNameSnapshot: prod2.productName,
            skuSnapshot: prod2.sku,
            unitPriceSnapshot: prod2.unitPrice,
            quantity: 2,
            totalPriceSnapshot: prod2.unitPrice * 2,
          },
        ],
      },
    },
  });

  console.log('✅ Seeding Sales Challans Completed.');
  console.log('🎉 Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
