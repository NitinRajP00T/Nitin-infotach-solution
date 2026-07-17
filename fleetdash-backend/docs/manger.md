FleetDash - Manager Dashboard Requirements
1. Project Objective

FleetDash is a cloud-based Fleet Management Platform that enables logistics companies to monitor, control, and optimize their entire vehicle fleet in real time.

The platform helps managers:

Monitor all vehicles live
Track every driver
Detect incidents immediately
Analyze fleet performance
Reduce operational costs
Improve driver safety
Optimize deliveries
2. Users
Super Admin

↓

Company Admin

↓

Fleet Manager

↓

Operations Manager

↓

Dispatcher

Each role has different permissions.

Example

Role	Permission
Super Admin	Everything
Company Admin	Company Settings
Fleet Manager	Vehicles + Drivers
Dispatcher	Trips Only
Analyst	Read Only Dashboard
3. Dashboard Overview

When Manager logs in

He should immediately know

How many vehicles?

How many online?

How many offline?

How many trips running?

How many completed today?

Any emergency?

Any vehicle outside geofence?

How much revenue today?

Any vehicle needs maintenance?

No need to open different pages.

Everything visible on Dashboard.

4. Sidebar
Dashboard

Live Fleet

Vehicles

Drivers

Trips

Orders

Dispatch Center

Geofence

Alerts

Analytics

Maintenance

Fuel

Reports

Users

Settings
5. Dashboard Widgets

Top Cards

Total Vehicles

Online Vehicles

Offline Vehicles

Running Trips

Completed Trips

Drivers Online

Today's Revenue

Critical Alerts
Charts

Vehicle Status

Running

Idle

Charging

Offline

Maintenance

Trip Analytics

Completed

Running

Cancelled

Delayed

Revenue

Daily

Weekly

Monthly

Fuel

Consumption

Average

Remaining
6. Live Fleet Module

This is the heart of project.

Manager opens map.

Manager sees

5000 Vehicles

↓

Live Moving

↓

Every second updating

Vehicle icon color

Green

Moving

Blue

Idle

Yellow

Charging

Red

Emergency

Gray

Offline

Click Vehicle

Right Panel opens

Vehicle Number

Driver

Current Speed

Current Location

Battery

Fuel

Temperature

Motor Status

Today's Distance

Current Trip

Last Update

Vehicle Health
7. Vehicle Management

Manager can

Add Vehicle

Edit Vehicle

Deactivate Vehicle

Assign Driver

Remove Driver

Assign Route

Vehicle History

Vehicle Documents

Insurance

Fitness

Pollution

Registration

Battery Details
8. Driver Management

Manager can

Add Driver

Remove Driver

Suspend Driver

Assign Vehicle

Transfer Vehicle

Driver Rating

Performance

Trip History

Attendance

Driving Hours

License

Documents
9. Trip Management

Manager can

Create Trip

Assign Driver

Assign Vehicle

Pickup

Destination

Expected Time

Distance

Priority

Cancel Trip

Pause Trip

Resume Trip

Complete Trip

Trip Timeline

Trip Created

↓

Driver Assigned

↓

Accepted

↓

Started

↓

Checkpoint

↓

Destination

↓

Completed
10. Dispatch Center

Dispatcher screen

Pending Orders

Available Drivers

Available Vehicles

Suggested Driver

Suggested Vehicle

Assign

Live Monitoring

Future

AI Route Optimization

11. Alerts Module

Manager receives

Overspeed

Harsh Brake

Battery Low

Fuel Low

Vehicle Offline

GPS Lost

Geofence Breach

Accident Detected

SOS

Maintenance Due

Every alert contains

Vehicle

Driver

Time

Location

Severity

Resolve Button
12. Geofence

Manager can

Draw Circle

Draw Polygon

Warehouse

Restricted Area

Delivery Zone

City Zone

Events

Entered

Exited

Stayed Too Long
13. Maintenance

Manager tracks

Service Due

Insurance Expiry

Battery Health

Tyres

Motor Health

Brake Status

Documents

AMC
14. Fuel / Battery Analytics

For EV

Battery %

Charge Cycles

Estimated Range

Charging Time

Charging Cost

For Petrol

Mileage

Fuel Used

Fuel Cost

Average Mileage
15. Analytics

KPIs

Average Speed

Vehicle Utilization

Driver Performance

Trip Success Rate

Idle Time

Downtime

Distance Covered

Revenue

Cost
16. Reports

Export

CSV

Excel

PDF

Reports

Daily

Weekly

Monthly

Custom
17. Notifications
In-App

Email

SMS

Push Notification
18. User Management
Create User

Roles

Permissions

Deactivate User

Audit Logs
19. Settings
Company

Logo

Timezone

Vehicle Types

Alert Rules

Notification Rules

API Keys

Integrations
Backend Architecture
React Dashboard

↓

API Gateway

↓

Express Server

↓

Authentication Service

↓

Fleet Service

↓

Trip Service

↓

Driver Service

↓

Notification Service

↓

Analytics Service

↓

Redis

↓

MongoDB

↓

Worker Threads

↓

Socket.io
How we'll handle millions of requests

Instead of every vehicle directly updating the UI:

5000 Vehicles

↓

GPS/IoT/Mobile App

↓

Socket Server

↓

Redis Pub/Sub

↓

Worker Threads

↓

MongoDB (Bucket Pattern)

↓

Notification Service

↓

React Dashboard

This keeps the system responsive even with a high volume of telemetry.