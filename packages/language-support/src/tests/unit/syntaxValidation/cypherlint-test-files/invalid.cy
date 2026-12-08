MATCH (n:Movie {title: invalidVar})
CALL {
  CREATE (p)
}
RETURN m, anotherInvalid;
