///|
/// A place with the ways that lead from it. The number of a place is its index in `Ways::places`.
priv struct WayPlace {
  is_point : Bool
  pass : Array[Pass]
  /// The places on the same floor that can be reached directly.
  next : Array[Int32]
  mut above : Int32?
  mut below : Int32?
}

///|
/// How a way got to a place. A way that arrives at a point from the same floor can only change the floor there.
priv enum Arrival {
  Departure
  SameFloor
  OtherFloor
}

///|
/// The numbers of a room and of the rooms inside it.
priv struct NumberedRoom {
  number : Int32
  inner : Array[NumberedRoom]
}

///|
/// All places of a building. For each floor, these are the floor itself, the outside, and its rooms.
priv struct Ways {
  places : Array[WayPlace]
  /// The numbers of the floors themselves. The number of the outside is one larger.
  floors : Array[Int32]
  rooms : Array[Array[NumberedRoom]]
  /// For each place and arrival, the last search that got there.
  seen : FixedArray[Int32]
  mut searches : Int32
}

///|
fn Ways::new(building : Building) -> Ways {
  let places = []
  let floors = []
  let rooms = []
  for floor in building.floors {
    floors.push(places.length())
    for _ in 0..<2 {
      places.push(WayPlace::new(is_point=false, []))
    }
    rooms.push(number_rooms(floor.rooms, places))
  }
  let ways = {
    places,
    floors,
    rooms,
    seen: FixedArray::make(places.length() * 3, 0),
    searches: 0,
  }
  for index, floor in building.floors {
    let has_door = Map([])
    ways.connect_doors(index, floor.doors, None, has_door)
    ways.connect_doors_of_rooms(index, floor.rooms, rooms[index], has_door)
    ways.connect_rooms(
      index,
      floor.rooms,
      rooms[index],
      floors[index],
      has_door,
    )
  }
  ways.connect_floors(building)
  ways
}

///|
fn WayPlace::new(is_point~ : Bool, pass : Array[Pass]) -> WayPlace {
  { is_point, pass, next: [], above: None, below: None, }
}

///|
fn number_rooms(
  rooms : Array[Room],
  places : Array[WayPlace],
) -> Array[NumberedRoom] {
  rooms.map(room => {
    let number = places.length()
    places.push(WayPlace::new(is_point=room.parts.is_empty(), room.pass))
    { number, inner: number_rooms(room.rooms, places), }
  })
}

///|
fn Ways::number_of(self : Ways, floor : Int32, place : Place) -> Int32 {
  match place {
    Floor => self.floors[floor]
    Outside => self.floors[floor] + 1
    Room(path) => {
      let mut room = self.rooms[floor][path[0]]
      for index in path[1:] {
        room = room.inner[index]
      }
      room.number
    }
  }
}

///|
/// Connects the doors in one block. `owner` is the number of its room, or `None` for a floor.
fn Ways::connect_doors(
  self : Ways,
  floor : Int32,
  doors : Array[Opening],
  owner : Int32?,
  has_door : Map[Int32, Unit],
) -> Unit {
  let is_inside = (number : Int32) => {
    match owner {
      Some(owner) => number == owner
      None => number != self.floors[floor] + 1
    }
  }
  for door in doors {
    let sides = door.between.map(place => self.number_of(floor, place))
    for from in sides {
      has_door[from] = ()
      for to in sides {
        let is_open = match door.pass {
          None => from != to
          Some(In) => !is_inside(from) && is_inside(to)
          Some(Out) => is_inside(from) && !is_inside(to)
          Some(_) => false
        }
        if is_open {
          self.places[from].next.push(to)
        }
      }
    }
  }
}

///|
fn Ways::connect_doors_of_rooms(
  self : Ways,
  floor : Int32,
  rooms : Array[Room],
  numbers : Array[NumberedRoom],
  has_door : Map[Int32, Unit],
) -> Unit {
  for index, room in rooms {
    let { number, inner, } = numbers[index]
    self.connect_doors(floor, room.doors, Some(number), has_door)
    self.connect_doors_of_rooms(floor, room.rooms, inner, has_door)
  }
}

///|
/// Connects points with the places that they are in, and rooms without a door with `around`.
fn Ways::connect_rooms(
  self : Ways,
  floor : Int32,
  rooms : Array[Room],
  numbers : Array[NumberedRoom],
  around : Int32,
  has_door : Map[Int32, Unit],
) -> Unit {
  for index, room in rooms {
    let { number, inner, } = numbers[index]
    let sides = if self.places[number].is_point {
      room.between.map(place => self.number_of(floor, place))
    } else if !has_door.contains(number) {
      [around]
    } else {
      []
    }
    for side in sides {
      self.places[number].next.push(side)
      self.places[side].next.push(number)
    }
    self.connect_rooms(floor, room.rooms, inner, number, has_door)
  }
}

///|
/// Connects the rooms that have the same ID on different floors and lead to other floors.
fn Ways::connect_floors(self : Ways, building : Building) -> Unit {
  let order = Array::makei(building.floors.length(), index => index)
  order.sort_by((a, b) => {
    let by_level = building.floors[a].level.compare(building.floors[b].level)
    if by_level == 0 {
      a.compare(b)
    } else {
      by_level
    }
  })
  let latest : Map[String, Int32] = Map([])
  for index in order {
    self.connect_to_lower_floors(
      building.floors[index].rooms,
      self.rooms[index],
      latest,
    )
  }
}

///|
fn Ways::connect_to_lower_floors(
  self : Ways,
  rooms : Array[Room],
  numbers : Array[NumberedRoom],
  latest : Map[String, Int32],
) -> Unit {
  for index, room in rooms {
    let { number, inner, } = numbers[index]
    if room.id is Some(id) &&
      (room.pass.contains(Up) || room.pass.contains(Down)) {
      if latest.get(id) is Some(lower) {
        let lead = direction => {
          room.pass.contains(direction) &&
          self.places[lower].pass.contains(direction)
        }
        if lead(Up) {
          self.places[lower].above = Some(number)
        }
        if lead(Down) {
          self.places[number].below = Some(lower)
        }
      }
      latest[id] = number
    }
    self.connect_to_lower_floors(room.rooms, inner, latest)
  }
}

///|
/// Tells whether there is a way from one room to another.
fn Ways::is_reachable(
  self : Ways,
  effort : Effort,
  from : Stop,
  to : Stop,
) -> Bool raise LayiaError {
  let goal = self.number_of(to.floor, Room(to.room))
  self.searches += 1
  let waiting = []
  let arrive = (number : Int32, arrival : Arrival) => {
    let index = number * 3 +
      (match arrival {
        Departure => 0
        SameFloor => 1
        OtherFloor => 2
      })
    if self.seen[index] != self.searches {
      self.seen[index] = self.searches
      waiting.push((number, arrival))
    }
  }
  arrive(self.number_of(from.floor, Room(from.room)), Departure)
  while waiting.pop() is Some((number, arrival)) {
    if number == goal {
      return true
    }
    let { is_point, pass, next, above, below, } = self.places[number]
    if pass.contains(Blocked) && !(arrival is Departure) {
      continue
    }
    effort.spend(next.length() / 4 + 1)
    if !is_point || !(arrival is SameFloor) {
      for other in next {
        arrive(other, SameFloor)
      }
    }
    if above is Some(above) {
      arrive(above, OtherFloor)
    }
    if below is Some(below) {
      arrive(below, OtherFloor)
    }
  }
  false
}
