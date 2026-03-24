package com.egairline.flight.infrastructure.persistence;

import com.egairline.flight.domain.Flight;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Repository;

@Repository
public class FlightJpaRepositoryImpl implements FlightJpaRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<Flight> findAllByOrderByDepartureTimeAsc() {
        CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
        CriteriaQuery<Flight> query = criteriaBuilder.createQuery(Flight.class);
        Root<Flight> flight = query.from(Flight.class);

        query.select(flight);
        query.orderBy(criteriaBuilder.asc(flight.get("departureTime")));

        return entityManager.createQuery(query).getResultList();
    }

    @Override
    public List<Flight> search(
            String origin,
            String destination,
            LocalDateTime departureStart,
            LocalDateTime departureEnd
    ) {
        CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
        CriteriaQuery<Flight> query = criteriaBuilder.createQuery(Flight.class);
        Root<Flight> flight = query.from(Flight.class);
        List<Predicate> predicates = new ArrayList<>();

        if (origin != null) {
            predicates.add(criteriaBuilder.equal(criteriaBuilder.upper(flight.get("origin")), origin.toUpperCase()));
        }
        if (destination != null) {
            predicates.add(criteriaBuilder.equal(criteriaBuilder.upper(flight.get("destination")), destination.toUpperCase()));
        }
        if (departureStart != null) {
            predicates.add(criteriaBuilder.greaterThanOrEqualTo(flight.get("departureTime"), departureStart));
        }
        if (departureEnd != null) {
            predicates.add(criteriaBuilder.lessThan(flight.get("departureTime"), departureEnd));
        }

        query.select(flight);
        if (!predicates.isEmpty()) {
            query.where(predicates.toArray(Predicate[]::new));
        }
        query.orderBy(criteriaBuilder.asc(flight.get("departureTime")));

        TypedQuery<Flight> typedQuery = entityManager.createQuery(query);
        return typedQuery.getResultList();
    }
}
